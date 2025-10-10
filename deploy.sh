#!/bin/bash

# Police Interrogation System - Deployment Script
# This script helps deploy the application using Docker Compose

set -e

echo "🚀 Police Interrogation System - Deployment Script"
echo "=================================================="

# Function to check if Docker is running
check_docker() {
    if ! sudo docker info > /dev/null 2>&1; then
        echo "❌ Docker is not running. Please start Docker and try again."
        exit 1
    fi
    echo "✅ Docker is running"
}

# Function to check if docker-compose is available
check_docker_compose() {
    if ! command -v docker-compose > /dev/null 2>&1; then
        echo "❌ docker-compose is not installed. Please install it first."
        exit 1
    fi
    echo "✅ docker-compose is available"
}

# Function to stop existing containers
stop_containers() {
    echo "🛑 Stopping existing containers..."
    sudo docker-compose down 2>/dev/null || true
}

# Function to build and start containers
start_containers() {
    echo "🔨 Building and starting containers..."
    sudo docker-compose up --build -d
    
    echo "⏳ Waiting for services to be ready..."
    sleep 10
    
    # Check if services are running
    if sudo docker-compose ps | grep -q "Up"; then
        echo "✅ Services are running successfully!"
        echo ""
        echo "🌐 Application URLs:"
        echo "   Frontend: http://localhost:3000"
        echo "   Backend API: http://localhost:8000"
        echo "   API Docs: http://localhost:8000/docs"
        echo ""
        echo "📊 Container Status:"
        sudo docker-compose ps
    else
        echo "❌ Some services failed to start. Check logs with: sudo docker-compose logs"
        exit 1
    fi
}

# Function to show logs
show_logs() {
    echo "📋 Container logs:"
    sudo docker-compose logs --tail=50
}

# Function to show help
show_help() {
    echo "Usage: $0 [COMMAND]"
    echo ""
    echo "Commands:"
    echo "  start     Build and start all services (default)"
    echo "  stop      Stop all services"
    echo "  restart   Restart all services"
    echo "  logs      Show container logs"
    echo "  status    Show container status"
    echo "  clean     Stop and remove all containers and images"
    echo "  help      Show this help message"
    echo ""
}

# Main script logic
case "${1:-start}" in
    start)
        check_docker
        check_docker_compose
        stop_containers
        start_containers
        ;;
    stop)
        echo "🛑 Stopping all services..."
        sudo docker-compose down
        echo "✅ All services stopped"
        ;;
    restart)
        check_docker
        check_docker_compose
        stop_containers
        start_containers
        ;;
    logs)
        show_logs
        ;;
    status)
        echo "📊 Container Status:"
        sudo docker-compose ps
        ;;
    clean)
        echo "🧹 Cleaning up containers and images..."
        sudo docker-compose down --rmi all --volumes --remove-orphans
        echo "✅ Cleanup completed"
        ;;
    help)
        show_help
        ;;
    *)
        echo "❌ Unknown command: $1"
        show_help
        exit 1
        ;;
esac
