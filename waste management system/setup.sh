#!/bin/bash
# Installation and Development Setup Script
# Smart Waste Management System

echo "🚀 Smart Waste Management System - Setup Script"
echo "================================================"
echo ""

# Check Node.js installation
if command -v node &> /dev/null; then
    echo "✓ Node.js is installed: $(node -v)"
else
    echo "✗ Node.js is not installed"
    echo "  Please install from https://nodejs.org/"
    exit 1
fi

# Check npm installation
if command -v npm &> /dev/null; then
    echo "✓ npm is installed: $(npm -v)"
else
    echo "✗ npm is not installed"
    exit 1
fi

echo ""
echo "Installing dependencies..."
npm install

echo ""
echo "================================================"
echo "Setup Complete! 🎉"
echo "================================================"
echo ""
echo "Available commands:"
echo "  npm start       - Start development server"
echo "  npm run dev     - Run with http-server"
echo "  npm run serve   - Run with live-server"
echo ""
echo "Next steps:"
echo "  1. Update src/js/firebase-config.js with your credentials"
echo "  2. Update index.html with your Google Maps API key"
echo "  3. Create Firestore collections (see SETUP.md)"
echo "  4. Run: npm start"
echo "  5. Open http://localhost:8000 in browser"
echo ""
echo "For detailed setup, see SETUP.md"
echo "For API documentation, see API.md"
echo "For quick start, see QUICKSTART.md"
echo ""
