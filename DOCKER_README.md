# Police Interrogation System - Docker Deployment

This document explains how to deploy the Police Interrogation System using Docker and Docker Compose.

## Prerequisites

- Docker (version 20.10 or higher)
- Docker Compose (version 1.29 or higher)
- Linux/macOS/Windows with Docker support

## Quick Start

### 1. Deploy the Application

```bash
# Make the deployment script executable
chmod +x deploy.sh

# Start all services
./deploy.sh start
```

### 2. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs

## Available Commands

The `deploy.sh` script provides several commands:

```bash
# Start all services (build and run)
./deploy.sh start

# Stop all services
./deploy.sh stop

# Restart all services
./deploy.sh restart

# View container logs
./deploy.sh logs

# Check container status
./deploy.sh status

# Clean up everything (containers, images, volumes)
./deploy.sh clean

# Show help
./deploy.sh help
```

## Manual Docker Commands

If you prefer to use Docker commands directly:

```bash
# Build and start all services
docker-compose up --build -d

# Stop all services
docker-compose down

# View logs
docker-compose logs -f

# Check status
docker-compose ps

# Rebuild specific service
docker-compose up --build -d frontend
docker-compose up --build -d backend
```

## Architecture

The application consists of two main services:

### Frontend Service
- **Image**: `ip-case_frontend`
- **Port**: 3000 (mapped to host)
- **Technology**: React + Vite + Nginx
- **Purpose**: User interface for the interrogation system

### Backend Service
- **Image**: `ip-case_backend`
- **Port**: 8000 (mapped to host)
- **Technology**: Python FastAPI + Uvicorn
- **Purpose**: API server and WebSocket handler for real-time audio streaming

## Configuration

### Environment Variables

You can customize the application by setting environment variables in `docker-compose.yml`:

```yaml
environment:
  - REACT_APP_API_URL=http://localhost:8000
  - REACT_APP_WS_URL=ws://localhost:8000
  - DATABASE_URL=sqlite:///./data/interrogation.db
```

### Port Configuration

Default ports can be changed in `docker-compose.yml`:

```yaml
ports:
  - "3000:80"  # Frontend
  - "8000:8000"  # Backend
```

## Data Persistence

- **Database**: SQLite database stored in `./backend/data/`
- **Uploads**: Audio files stored in `./backend/uploads/`
- **Logs**: Container logs accessible via `docker-compose logs`

## Troubleshooting

### Common Issues

1. **Port already in use**
   ```bash
   # Check what's using the port
   sudo ss -tlnp | grep -E ':(3000|8000)'
   
   # Kill the process or change ports in docker-compose.yml
   ```

2. **Container won't start**
   ```bash
   # Check logs
   docker-compose logs [service_name]
   
   # Rebuild containers
   docker-compose up --build --force-recreate
   ```

3. **Permission issues**
   ```bash
   # Fix file permissions
   sudo chown -R $USER:$USER .
   ```

### Health Checks

The backend service includes health checks. You can verify it's working:

```bash
# Check backend health
curl http://localhost:8000/

# Expected response:
# {"message":"Police Interrogation System API","status":"running"}
```

## Development

For development, you can run services individually:

```bash
# Run only backend
docker-compose up backend

# Run only frontend
docker-compose up frontend

# Run with live reload (if configured)
docker-compose -f docker-compose.dev.yml up
```

## Production Deployment

For production deployment:

1. Update environment variables for production URLs
2. Configure proper SSL certificates
3. Set up reverse proxy (nginx/traefik)
4. Configure database backups
5. Set up monitoring and logging

## Cleanup

To completely remove the application:

```bash
# Stop and remove everything
./deploy.sh clean

# Or manually
docker-compose down --rmi all --volumes --remove-orphans
```

## Support

If you encounter issues:

1. Check container logs: `./deploy.sh logs`
2. Verify container status: `./deploy.sh status`
3. Check Docker daemon: `docker info`
4. Review this documentation

## File Structure

```
ip-case/
├── docker-compose.yml          # Docker Compose configuration
├── deploy.sh                   # Deployment script
├── frontend/
│   ├── Dockerfile             # Frontend container definition
│   └── nginx.conf             # Nginx configuration
├── backend/
│   ├── Dockerfile             # Backend container definition
│   └── .dockerignore          # Backend ignore file
└── DOCKER_README.md           # This file
```
