# Which Terraform and which provider versions this code expects.
terraform {
  required_version = ">= 1.10"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }

    archive = {
      source  = "hashicorp/archive"
      version = "~> 2.0"
    }
  }
}

# Everything lives in us-east-1. CloudFront only accepts ACM certificates
# from us-east-1, so keeping one region avoids a second provider.
provider "aws" {
  region = var.aws_region

  # These tags are added to every resource, so you can find them in the console.
  default_tags {
    tags = {
      Project   = var.project_name
      ManagedBy = "terraform"
    }
  }
}
