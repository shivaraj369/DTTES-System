#!/bin/bash

# DTTES Cloud Deployment Helper (Linux/Mac)
# This script sets up GitHub and prepares for Vercel/Render deployment

echo ""
echo "======================================"
echo " DTTES Cloud Deployment Setup"
echo "======================================"
echo ""

# Check if git is installed
if ! command -v git &> /dev/null; then
    echo "ERROR: Git is not installed. Download from https://git-scm.com"
    exit 1
fi

# Initialize git if needed
if [ ! -d .git ]; then
    echo "Initializing Git repository..."
    git init
fi

# Configure git
echo ""
read -p "Enter your GitHub email: " GIT_EMAIL
read -p "Enter your GitHub username (real name): " GIT_NAME

git config user.email "$GIT_EMAIL"
git config user.name "$GIT_NAME"

echo ""
echo "Staging files for GitHub..."
git add .
git commit -m "Initial DTTES System commit - ready for cloud deployment"

echo ""
echo "======================================"
echo " NEXT STEPS"
echo "======================================"
echo ""
echo "1. Go to https://github.com/new"
echo "2. Create repository: DTTES-System (private)"
echo "3. Copy the HTTPS URL from GitHub"
echo "4. Run these commands:"
echo "   git remote add origin https://github.com/USERNAME/DTTES-System.git"
echo "   git branch -M main"
echo "   git push -u origin main"
echo ""
echo "5. After pushing, go to:"
echo "   - Render: https://dashboard.render.com"
echo "   - Vercel: https://vercel.com/dashboard"
echo ""
echo "6. Connect both and deploy! Follow CLOUD_DEPLOYMENT_GUIDE.md"
echo ""
