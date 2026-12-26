# The chatbot: CloudFront /api/* -> API Gateway -> Lambda -> Bedrock.

locals {
  chat_model = "qwen.qwen3-32b-v1:0"
}

# --- Code -------------------------------------------------------------------

data "archive_file" "chat" {
  type        = "zip"
  source_dir  = "${path.module}/../backend/chat"
  output_path = "${path.module}/build/chat.zip"
  excludes    = ["__pycache__"]
}

resource "aws_lambda_function" "chat" {
  function_name    = "${var.project_name}-chat"
  role             = aws_iam_role.chat.arn
  runtime          = "python3.14"
  architectures    = ["arm64"]
  handler          = "handler.lambda_handler"
  filename         = data.archive_file.chat.output_path
  source_code_hash = data.archive_file.chat.output_base64sha256
  memory_size      = 256
  timeout          = 28 # API Gateway gives up at 30

  environment {
    variables = {
      MODEL_ID    = local.chat_model
      TABLE_NAME  = aws_dynamodb_table.chat_usage.name
      DAILY_LIMIT = var.chat_daily_limit
    }
  }

  depends_on = [aws_cloudwatch_log_group.chat, aws_iam_role_policy.chat]
}

resource "aws_cloudwatch_log_group" "chat" {
  name              = "/aws/lambda/${var.project_name}-chat"
  retention_in_days = 14
}

# --- Daily counter ----------------------------------------------------------

resource "aws_dynamodb_table" "chat_usage" {
  name         = "${var.project_name}-chat-usage"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "day"

  attribute {
    name = "day"
    type = "S"
  }

  ttl {
    attribute_name = "expires_at"
    enabled        = true
  }
}

# --- Permissions ------------------------------------------------------------

data "aws_iam_policy_document" "chat_trust" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "chat" {
  name               = "${var.project_name}-chat"
  assume_role_policy = data.aws_iam_policy_document.chat_trust.json
}

data "aws_iam_policy_document" "chat" {
  statement {
    sid       = "CallTheModel"
    actions   = ["bedrock:InvokeModel"]
    resources = ["arn:aws:bedrock:${var.aws_region}::foundation-model/${local.chat_model}"]
  }

  statement {
    sid       = "CountQuestions"
    actions   = ["dynamodb:UpdateItem"]
    resources = [aws_dynamodb_table.chat_usage.arn]
  }

  statement {
    sid       = "WriteLogs"
    actions   = ["logs:CreateLogStream", "logs:PutLogEvents"]
    resources = ["${aws_cloudwatch_log_group.chat.arn}:*"]
  }
}

resource "aws_iam_role_policy" "chat" {
  name   = "chat"
  role   = aws_iam_role.chat.id
  policy = data.aws_iam_policy_document.chat.json
}

# --- API Gateway ------------------------------------------------------------

resource "aws_apigatewayv2_api" "chat" {
  name          = "${var.project_name}-chat"
  protocol_type = "HTTP"
}

resource "aws_apigatewayv2_integration" "chat" {
  api_id                 = aws_apigatewayv2_api.chat.id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_function.chat.invoke_arn
  payload_format_version = "2.0"
}

resource "aws_apigatewayv2_route" "chat" {
  api_id    = aws_apigatewayv2_api.chat.id
  route_key = "POST /api/chat"
  target    = "integrations/${aws_apigatewayv2_integration.chat.id}"
}

resource "aws_apigatewayv2_stage" "chat" {
  api_id      = aws_apigatewayv2_api.chat.id
  name        = "$default"
  auto_deploy = true

  default_route_settings {
    throttling_rate_limit  = 1 # requests per second, all visitors together
    throttling_burst_limit = 5
  }
}

resource "aws_lambda_permission" "chat" {
  statement_id  = "AllowApiGateway"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.chat.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.chat.execution_arn}/*/*/api/chat"
}

# --- Budget alert -----------------------------------------------------------

resource "aws_budgets_budget" "monthly" {
  name         = "${var.project_name}-monthly"
  budget_type  = "COST"
  limit_amount = "5"
  limit_unit   = "USD"
  time_unit    = "MONTHLY"

  notification {
    comparison_operator        = "GREATER_THAN"
    threshold                  = 50
    threshold_type             = "PERCENTAGE"
    notification_type          = "ACTUAL"
    subscriber_email_addresses = [var.alert_email]
  }
}