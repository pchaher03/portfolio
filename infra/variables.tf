variable "aws_region" {
  description = "AWS region. Keep us-east-1: CloudFront certificates must live there."
  type        = string
  default     = "us-east-1"
}

variable "project_name" {
  description = "Short name used in resource names and tags."
  type        = string
  default     = "portfolio"
}

variable "domain_name" {
  description = "Your domain, e.g. pablochavez.dev. Leave empty to use the free *.cloudfront.net address."
  type        = string
  default     = ""
}

variable "github_repo" {
  description = "owner/repo allowed to deploy from GitHub Actions, e.g. pchaher03/portfolio. Leave empty to skip."
  type        = string
  default     = ""
}

variable "alert_email" {
  description = "Where AWS sends the budget alert."
  type        = string
}

variable "chat_daily_limit" {
  description = "Most questions the chatbot answers per day, all visitors together."
  type        = number
  default     = 300
}