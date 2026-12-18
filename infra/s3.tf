# The bucket that holds the built site (the contents of frontend/dist).
# It stays private: only CloudFront can read it.

data "aws_caller_identity" "current" {}

resource "aws_s3_bucket" "site" {
  # Bucket names are global across all AWS accounts, so we add the account id.
  bucket = "${var.project_name}-site-${data.aws_caller_identity.current.account_id}"

  # Lets `terraform destroy` delete the bucket even if it still has files.
  force_destroy = true
}

# Block every form of public access. Visitors go through CloudFront instead.
resource "aws_s3_bucket_public_access_block" "site" {
  bucket = aws_s3_bucket.site.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

# Disable ACLs; access is controlled only by the bucket policy below.
resource "aws_s3_bucket_ownership_controls" "site" {
  bucket = aws_s3_bucket.site.id

  rule {
    object_ownership = "BucketOwnerEnforced"
  }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "site" {
  bucket = aws_s3_bucket.site.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

# The policy: "the CloudFront distribution named below may read objects".
data "aws_iam_policy_document" "site_bucket" {
  statement {
    sid       = "AllowCloudFrontRead"
    actions   = ["s3:GetObject"]
    resources = ["${aws_s3_bucket.site.arn}/*"]

    principals {
      type        = "Service"
      identifiers = ["cloudfront.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "AWS:SourceArn"
      values   = [aws_cloudfront_distribution.site.arn]
    }
  }
}

resource "aws_s3_bucket_policy" "site" {
  bucket = aws_s3_bucket.site.id
  policy = data.aws_iam_policy_document.site_bucket.json

  # Apply the policy after public access is blocked, so AWS doesn't reject it.
  depends_on = [aws_s3_bucket_public_access_block.site]
}
