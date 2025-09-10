#!/bin/bash

# Get current branch name
CURRENT_BRANCH=$(git branch --show-current)

echo "Current branch: $CURRENT_BRANCH"

# Define environment files for different branches
case $CURRENT_BRANCH in
  "main")
    ENV_FILE=".env.main"
    echo "Using production environment settings..."
    ;;
  "chadwell-demo")
    ENV_FILE=".env.chadwell-demo"
    echo "Using chadwell-demo environment settings..."
    ;;
  *)
    ENV_FILE=".env.default"
    echo "Using default environment settings for branch: $CURRENT_BRANCH"
    ;;
esac

# Create the branch-specific env file if it doesn't exist
if [ ! -f "$ENV_FILE" ]; then
  echo "Creating $ENV_FILE..."
  
  if [ "$CURRENT_BRANCH" = "chadwell-demo" ]; then
    # Create chadwell-demo specific env file
    cat > "$ENV_FILE" << 'EOF'
# Branch-specific environment for chadwell-demo
DATABASE_URL="YOUR_DATABASE_URL_HERE"
DIRECT_URL="YOUR_DIRECT_DATABASE_URL_HERE"

# Copy other required variables from .env (replace with your actual values)
WORKOS_API_KEY='YOUR_WORKOS_API_KEY_HERE'
WORKOS_CLIENT_ID='YOUR_WORKOS_CLIENT_ID_HERE'
WORKOS_COOKIE_PASSWORD="YOUR_WORKOS_COOKIE_PASSWORD_HERE"
NEXT_PUBLIC_WORKOS_REDIRECT_URI="http://localhost:3000/callback"
OPENAI_API_KEY=YOUR_OPENAI_API_KEY_HERE
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=YOUR_STRIPE_PUBLISHABLE_KEY_HERE
RESEND_API_KEY=YOUR_RESEND_API_KEY_HERE
SUPABASE_SERVICE_ROLE_KEY=YOUR_SUPABASE_SERVICE_ROLE_KEY_HERE
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY_HERE
EOF
  else
    # For other branches, copy from .env
    cp .env "$ENV_FILE"
  fi
fi

# Copy the branch-specific env to .env.local
cp "$ENV_FILE" .env.local

echo "✅ Switched to $ENV_FILE and updated .env.local"
echo "🚀 You can now run 'npm run dev' with branch-specific environment variables"
