# Lets GitHub Actions deploy without storing AWS keys in GitHub.
# GitHub hands the workflow a short-lived token; AWS trusts it through OIDC
# and lets it assume this role. Created only when var.github_repo is set.

locals {
  use_github = var.github_repo != ""
}

resource "aws_iam_openid_connect_provider" "github" {
  count          = local.use_github ? 1 : 0
  url            = "https://token.actions.githubusercontent.com"
  client_id_list = ["sts.amazonaws.com"]
}

# Who may assume the role: only workflows on the main branch of your repo.
data "aws_iam_policy_document" "github_trust" {
  count = local.use_github ? 1 : 0

  statement {
    actions = ["sts:AssumeRoleWithWebIdentity"]

    principals {
      type        = "Federated"
      identifiers = [aws_iam_openid_connect_provider.github[0].arn]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:aud"
      values   = ["sts.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:sub"
      values   = ["repo:${var.github_repo}:ref:refs/heads/main"]
    }
  }
}

resource "aws_iam_role" "github_deploy" {
  count              = local.use_github ? 1 : 0
  name               = "${var.project_name}-github-deploy"
  assume_role_policy = data.aws_iam_policy_document.github_trust[0].json
}

# What the role may do: upload to this one bucket and invalidate this one
# distribution. Nothing else (least privilege).
data "aws_iam_policy_document" "github_deploy" {
  count = local.use_github ? 1 : 0

  statement {
    actions   = ["s3:ListBucket"]
    resources = [aws_s3_bucket.site.arn]
  }

  statement {
    actions   = ["s3:PutObject", "s3:DeleteObject"]
    resources = ["${aws_s3_bucket.site.arn}/*"]
  }

  statement {
    actions   = ["cloudfront:CreateInvalidation"]
    resources = [aws_cloudfront_distribution.site.arn]
  }
}

resource "aws_iam_role_policy" "github_deploy" {
  count  = local.use_github ? 1 : 0
  name   = "deploy-site"
  role   = aws_iam_role.github_deploy[0].id
  policy = data.aws_iam_policy_document.github_deploy[0].json
}
