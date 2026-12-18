output "bucket_name" {
  description = "Upload frontend/dist here."
  value       = aws_s3_bucket.site.bucket
}

output "distribution_id" {
  description = "Needed to invalidate the CloudFront cache after a deploy."
  value       = aws_cloudfront_distribution.site.id
}

output "cloudfront_url" {
  description = "Works right away, even without a domain."
  value       = "https://${aws_cloudfront_distribution.site.domain_name}"
}

output "site_url" {
  value = local.use_domain ? "https://${var.domain_name}" : "https://${aws_cloudfront_distribution.site.domain_name}"
}

output "github_deploy_role_arn" {
  description = "Put this in the GitHub secret AWS_DEPLOY_ROLE_ARN."
  value       = local.use_github ? aws_iam_role.github_deploy[0].arn : null
}
