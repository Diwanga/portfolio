#!/usr/bin/env bash
# Publish the portfolio: sync site/ to S3, then refresh CloudFront.
#
#   ./deploy.sh            deploy for real
#   ./deploy.sh --dry-run  list what would change; touches nothing
#
# Uses the AWS CLI default profile. Settings come from environment variables,
# or put your values after ":-" below, e.g. "${S3_BUCKET:-my-portfolio-bucket}".
set -euo pipefail

S3_BUCKET="${S3_BUCKET:-}"                                  # e.g. my-portfolio-bucket
CLOUDFRONT_DISTRIBUTION_ID="${CLOUDFRONT_DISTRIBUTION_ID:-}" # e.g. E1ABCDEF2GHIJK

SHORT_CACHE="public, max-age=300, must-revalidate" # HTML and Project data
LONG_CACHE="public, max-age=604800"                # CSS, JS, images

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SITE_DIR="$ROOT/site"

dry_run=false
for arg in "$@"; do
  case "$arg" in
    --dry-run) dry_run=true ;;
    *) echo "Unknown option: $arg (use --dry-run or nothing)" >&2; exit 2 ;;
  esac
done

missing=()
[ -n "$S3_BUCKET" ] || missing+=("S3_BUCKET")
[ -n "$CLOUDFRONT_DISTRIBUTION_ID" ] || missing+=("CLOUDFRONT_DISTRIBUTION_ID")
if [ ${#missing[@]} -gt 0 ]; then
  echo "Error: missing setting(s): ${missing[*]}." >&2
  echo "Set them at the top of deploy.sh or as environment variables. Nothing was uploaded." >&2
  exit 1
fi

sync_flags=(--delete)
$dry_run && sync_flags+=(--dryrun)

# Long-cached assets: everything except HTML and JSON.
aws s3 sync "$SITE_DIR" "s3://$S3_BUCKET" "${sync_flags[@]}" \
  --exclude "*.html" --exclude "*.json" \
  --cache-control "$LONG_CACHE"

# Short-cached pages and Project data.
aws s3 sync "$SITE_DIR" "s3://$S3_BUCKET" "${sync_flags[@]}" \
  --exclude "*" --include "*.html" --include "*.json" \
  --cache-control "$SHORT_CACHE"

if $dry_run; then
  echo "Dry run: nothing was uploaded, deleted or invalidated."
  exit 0
fi

aws cloudfront create-invalidation \
  --distribution-id "$CLOUDFRONT_DISTRIBUTION_ID" \
  --paths "/*"
echo "Deployed to s3://$S3_BUCKET and invalidated CloudFront $CLOUDFRONT_DISTRIBUTION_ID."
