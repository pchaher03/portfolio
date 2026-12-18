# Where Terraform keeps its state file (its memory of what it created).
#
# Step 1: leave this commented out. State is saved locally in
#         infra/terraform.tfstate (already ignored by .gitignore).
# Step 2 (optional, later): create a bucket for state by hand, uncomment
#         this block and run `terraform init -migrate-state`.
#         `use_lockfile` gives you locking without a DynamoDB table.
#
# terraform {
#   backend "s3" {
#     bucket       = "pchaher-terraform-state"
#     key          = "portfolio/terraform.tfstate"
#     region       = "us-east-1"
#     encrypt      = true
#     use_lockfile = true
#   }
# }
