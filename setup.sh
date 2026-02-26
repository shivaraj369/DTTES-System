#!/bin/bash

# STTES Complete System Setup & Deployment Script
# Automates backend and frontend setup for development and production

set -e  # Exit on error

# Color codes for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Utility functions
print_step() {
  echo -e "${BLUE}==== $1 ====${NC}"
}

print_success() {
  echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
  echo -e "${RED}✗ $1${NC}"
}

print_warning() {
  echo -e "${YELLOW}⚠ $1${NC}"
}

# Check prerequisites
check_prerequisites() {
  print_step "Checking Prerequisites"
  
  # Check Node.js
  if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js 16 or higher."
    exit 1
  fi
  print_success "Node.js $(node -v) found"
  
  # Check npm
  if ! command -v npm &> /dev/null; then
    print_error "npm is not installed"
    exit 1
  fi
  print_success "npm $(npm -v) found"
  
  # Check PostgreSQL
  if ! command -v psql &> /dev/null; then
    print_warning "PostgreSQL is not installed. Some features will be unavailable."
    print_warning "Install PostgreSQL from: https://www.postgresql.org/download/"
  else
    print_success "PostgreSQL $(psql --version) found"
  fi
}

# Setup backend
setup_backend() {
  print_step "Setting up Backend (Node.js + Express)"
  
  cd backend
  
  # Check if node_modules exists
  if [ ! -d "node_modules" ]; then
    print_step "Installing backend dependencies..."
    npm install
    print_success "Backend dependencies installed"
  else
    print_warning "node_modules already exists, skipping npm install"
  fi
  
  # Copy .env if it doesn't exist
  if [ ! -f ".env" ]; then
    if [ -f ".env.example" ]; then
      cp .env.example .env
      print_success ".env file created from template"
      print_warning "Please update .env with your database credentials"
    else
      print_warning ".env file not found. Create one with your configuration."
    fi
  else
    print_success ".env file already exists"
  fi
  
  # Build TypeScript
  print_step "Building TypeScript..."
  npm run build
  print_success "Backend build complete"
  
  cd ..
}

# Setup frontend
setup_frontend() {
  print_step "Setting up Frontend (React)"
  
  cd web-admin
  
  # Check if node_modules exists
  if [ ! -d "node_modules" ]; then
    print_step "Installing frontend dependencies..."
    npm install
    print_success "Frontend dependencies installed"
  else
    print_warning "node_modules already exists, skipping npm install"
  fi
  
  # Create .env for React if needed
  if [ ! -f ".env" ]; then
    echo "REACT_APP_API_URL=http://localhost:5000" > .env
    print_success ".env file created for frontend"
  fi
  
  cd ..
}

# Setup database
setup_database() {
  print_step "Setting up Database (PostgreSQL)"
  
  # Check if PostgreSQL is available
  if ! command -v psql &> /dev/null; then
    print_warning "PostgreSQL is not available. Skipping database setup."
    print_warning "Run database migrations manually with: npm run migrate"
    return 0
  fi
  
  # Prompt for database configuration
  print_warning "Please enter your PostgreSQL credentials:"
  read -p "Database Host [localhost]: " db_host
  db_host=${db_host:-localhost}
  
  read -p "Database Port [5432]: " db_port
  db_port=${db_port:-5432}
  
  read -p "Database Name [dttes_db]: " db_name
  db_name=${db_name:-dttes_db}
  
  read -p "Database User [postgres]: " db_user
  db_user=${db_user:-postgres}
  
  read -sp "Database Password: " db_password
  echo
  
  # Update backend .env with database credentials
  cd backend
  if [ -f ".env" ]; then
    # Use sed to update .env values (cross-platform compatible)
    if [[ "$OSTYPE" == "darwin"* ]]; then
      # macOS
      sed -i '' "s/DB_HOST=.*/DB_HOST=$db_host/" .env
      sed -i '' "s/DB_PORT=.*/DB_PORT=$db_port/" .env
      sed -i '' "s/DB_NAME=.*/DB_NAME=$db_name/" .env
      sed -i '' "s/DB_USER=.*/DB_USER=$db_user/" .env
      sed -i '' "s/DB_PASSWORD=.*/DB_PASSWORD=$db_password/" .env
    else
      # Linux
      sed -i "s/DB_HOST=.*/DB_HOST=$db_host/" .env
      sed -i "s/DB_PORT=.*/DB_PORT=$db_port/" .env
      sed -i "s/DB_NAME=.*/DB_NAME=$db_name/" .env
      sed -i "s/DB_USER=.*/DB_USER=$db_user/" .env
      sed -i "s/DB_PASSWORD=.*/DB_PASSWORD=$db_password/" .env
    fi
    print_success "Database credentials updated in .env"
  fi
  
  # Run migrations
  print_step "Running database migrations..."
  npm run migrate 2>/dev/null || print_warning "Could not run migrations. Run manually with: npm run migrate"
  
  cd ..
}

# Start dev servers
start_dev_servers() {
  print_step "Starting Development Servers"
  
  print_step "Starting Backend Server..."
  cd backend
  npm run dev &
  backend_pid=$!
  print_success "Backend started (PID: $backend_pid)"
  cd ..
  
  # Wait a moment for backend to start
  sleep 3
  
  print_step "Starting Frontend Server..."
  cd web-admin
  REACT_APP_API_URL=http://localhost:5000 npm start &
  frontend_pid=$!
  print_success "Frontend started (PID: $frontend_pid)"
  cd ..
  
  echo -e "${GREEN}"
  echo "═════════════════════════════════════════"
  echo "STTES Development Environment Started!"
  echo "═════════════════════════════════════════"
  echo -e "${NC}"
  echo "Backend API:  http://localhost:5000"
  echo "Frontend:     http://localhost:3000"
  echo ""
  echo "Test credentials:"
  echo "  Email: officer@police.gov"
  echo "  Password: securePassword123"
  echo ""
  echo "Press Ctrl+C to stop servers..."
  echo ""
  
  # Keep script alive
  wait
}

# Docker setup
setup_docker() {
  print_step "Setting up Docker Containers"
  
  if ! command -v docker &> /dev/null; then
    print_error "Docker is not installed. Please install Docker first."
    return 1
  fi
  
  print_success "Docker found"
  
  # Check for docker-compose
  if command -v docker-compose &> /dev/null; then
    print_step "Starting containers with Docker Compose..."
    docker-compose up -d
    print_success "Containers started"
  else
    print_warning "docker-compose not found. Building and running manually..."
    docker build -t sttes-backend ./backend
    docker build -t sttes-frontend ./web-admin
    print_success "Docker images built"
  fi
}

# Production builds
build_production() {
  print_step "Building for Production"
  
  # Backend build
  cd backend
  print_step "Building backend..."
  npm run build
  print_success "Backend build complete"
  cd ..
  
  # Frontend build
  cd web-admin
  print_step "Building frontend..."
  REACT_APP_API_URL=/api npm run build
  print_success "Frontend build complete"
  cd ..
  
  echo -e "${GREEN}"
  echo "Production builds ready!"
  echo "Backend: backend/dist/"
  echo "Frontend: web-admin/build/"
  echo -e "${NC}"
}

# Help menu
show_help() {
  cat << EOF
${GREEN}STTES - Smart Transparent Traffic Enforcement System${NC}
${BLUE}Setup & Deployment Script${NC}

Usage: bash setup.sh [option]

Options:
  check       - Check prerequisites only
  backend     - Setup backend only
  frontend    - Setup frontend only
  database    - Setup database only
  dev         - Full development setup + start servers
  docker      - Setup and start with Docker
  build       - Build for production
  clean       - Remove node_modules and build artifacts
  help        - Show this help message

Examples:
  bash setup.sh dev              # Setup everything and start dev servers
  bash setup.sh docker           # Run with Docker
  bash setup.sh build            # Build for production

EOF
}

# Clean artifacts
clean_artifacts() {
  print_step "Cleaning Build Artifacts"
  
  rm -rf backend/node_modules backend/dist
  rm -rf web-admin/node_modules web-admin/build
  
  print_success "Cleaned successfully"
}

# Main logic
main() {
  # Default action
  action=${1:-help}
  
  case $action in
    check)
      check_prerequisites
      ;;
    backend)
      check_prerequisites
      setup_backend
      ;;
    frontend)
      check_prerequisites
      setup_frontend
      ;;
    database)
      check_prerequisites
      setup_database
      ;;
    dev)
      check_prerequisites
      setup_backend
      setup_frontend
      setup_database
      start_dev_servers
      ;;
    docker)
      check_prerequisites
      setup_docker
      ;;
    build)
      check_prerequisites
      build_production
      ;;
    clean)
      clean_artifacts
      ;;
    help|--help|-h)
      show_help
      ;;
    *)
      print_error "Unknown option: $action"
      show_help
      exit 1
      ;;
  esac
}

# Run main function
main "$@"
