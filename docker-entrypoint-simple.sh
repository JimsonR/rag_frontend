#!/bin/sh

# Docker entrypoint script for React app
# Simplified version - no environment variable injection needed
# Uses relative URLs with nginx proxy

set -e

# Main execution
echo "Starting Docker entrypoint..."
echo "Using relative API URLs with nginx proxy"
echo "Frontend requests /api/* → nginx → backend:8000/api/*"

echo "Environment setup complete. Starting nginx..."

# Execute the original command
exec "$@"
