# Everything in this file is created only when var.domain_name is set.
# `count = local.use_domain ? 1 : 0` is how Terraform says "optional".

# The hosted zone Route 53 created when you registered the domain.
data "aws_route53_zone" "site" {
  count        = local.use_domain ? 1 : 0
  name         = var.domain_name
  private_zone = false
}

# A free TLS certificate for the apex and www.
resource "aws_acm_certificate" "site" {
  count                     = local.use_domain ? 1 : 0
  domain_name               = var.domain_name
  subject_alternative_names = ["www.${var.domain_name}"]
  validation_method         = "DNS"

  lifecycle {
    create_before_destroy = true
  }
}

# ACM proves you own the domain by asking for special DNS records.
resource "aws_route53_record" "cert_validation" {
  for_each = local.use_domain ? {
    for dvo in aws_acm_certificate.site[0].domain_validation_options : dvo.domain_name => {
      name   = dvo.resource_record_name
      type   = dvo.resource_record_type
      record = dvo.resource_record_value
    }
  } : {}

  zone_id         = data.aws_route53_zone.site[0].zone_id
  name            = each.value.name
  type            = each.value.type
  records         = [each.value.record]
  ttl             = 60
  allow_overwrite = true
}

# Waits until ACM says the certificate is issued (usually a few minutes).
resource "aws_acm_certificate_validation" "site" {
  count                   = local.use_domain ? 1 : 0
  certificate_arn         = aws_acm_certificate.site[0].arn
  validation_record_fqdns = [for r in aws_route53_record.cert_validation : r.fqdn]
}

# Point pablochavez.dev and www.pablochavez.dev at CloudFront,
# over IPv4 (A) and IPv6 (AAAA).
resource "aws_route53_record" "site" {
  for_each = local.use_domain ? {
    for pair in setproduct(local.aliases, ["A", "AAAA"]) : "${pair[0]}-${pair[1]}" => {
      name = pair[0]
      type = pair[1]
    }
  } : {}

  zone_id = data.aws_route53_zone.site[0].zone_id
  name    = each.value.name
  type    = each.value.type

  alias {
    name                   = aws_cloudfront_distribution.site.domain_name
    zone_id                = aws_cloudfront_distribution.site.hosted_zone_id
    evaluate_target_health = false
  }
}
