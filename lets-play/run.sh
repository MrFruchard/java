#!/bin/bash

echo "========================================"
echo "Let's Play - Spring Boot Application"
echo "========================================"
echo ""

# Check if MongoDB is running
if ! pgrep -x "mongod" > /dev/null; then
    echo "❌ MongoDB is not running!"
    echo "Please start MongoDB first:"
    echo "  - macOS: brew services start mongodb-community"
    echo "  - Linux: sudo systemctl start mongod"
    echo "  - Docker: docker run -d -p 27017:27017 --name mongodb mongo:latest"
    exit 1
fi

echo "✅ MongoDB is running"
echo ""

# Check if Maven is installed
if ! command -v mvn &> /dev/null; then
    echo "❌ Maven is not installed!"
    echo "Please install Maven: https://maven.apache.org/download.cgi"
    exit 1
fi

echo "✅ Maven is installed"
echo ""

# Build and run the application
echo "Building and starting the application..."
echo ""

mvn clean spring-boot:run
