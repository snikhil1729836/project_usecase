# React Quiz App — Azure DevOps CI/CD on AKS

A React-based quiz application containerised with Docker and deployed to **Azure Kubernetes Service (AKS)** via a fully automated **Azure DevOps CI/CD pipeline**.

---

## Table of Contents

- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Azure Resources](#azure-resources)
- [Service Connections](#service-connections)
- [CI/CD Pipeline Overview](#cicd-pipeline-overview)
- [Pipeline Stages](#pipeline-stages)
- [Kubernetes Manifests](#kubernetes-manifests)
- [Branching Policy](#branching-policy)
- [Local Development](#local-development)

---

## Project Structure

```
quiz-app/
├── src/
│   ├── App.js               # Main React component (Quiz logic)
│   ├── App.css              # Application styles
│   └── index.js             # React entry point
├── public/
│   └── index.html           # HTML template
├── kubernetes/
│   ├── deployment.yaml      # AKS Deployment manifest (2 replicas)
│   └── service.yaml         # LoadBalancer Service manifest
├── Dockerfile               # Multi-stage Docker build (Node → Nginx)
├── .dockerignore            # Files excluded from Docker build context
├── azure-pipelines.yml      # Azure DevOps CI/CD pipeline (4 stages)
├── package.json             # Node.js dependencies and scripts
└── README.md                # This file
```

---

## Prerequisites

- Azure subscription with sufficient permissions
- Azure DevOps organisation and project
- Azure CLI installed locally (for initial setup)
- Node.js 18+ (for local development)
- Docker (for local image builds)

---

## Azure Resources

| Resource | Name | Purpose |
|---|---|---|
| Azure Kubernetes Service | `AKS` | Hosts the running application |
| Azure Container Registry | `devopsacr1729` | Stores built Docker images |
| ACR Login Server | `devopsacr1729.azurecr.io` | Image pull endpoint for AKS |

### Create AKS Cluster

```bash
az aks create \
  --resource-group <your-resource-group> \
  --name AKS \
  --node-count 2 \
  --generate-ssh-keys
```

### Create Azure Container Registry

```bash
az acr create \
  --resource-group <your-resource-group> \
  --name devopsacr1729 \
  --sku Basic
```

---

## Service Connections

Three service connections must be configured in **Azure DevOps → Project Settings → Service Connections**:

| Connection Name | Type | Used For |
|---|---|---|
| `acr-conn` | Docker Registry (ACR) | Push Docker images to ACR in the Push stage |
| `aks-conn` | Kubernetes (AKS) | Deploy manifests to AKS in the Deploy stage |
| `az-conn` | Azure Resource Manager | Run Azure CLI to attach ACR to AKS |

---

## CI/CD Pipeline Overview

File: `azure-pipelines.yml`

- **Trigger:** Automatically runs on every push to the `main` branch
- **Agent Pool:** `quiz-pool` (self-hosted agent pool)
- **Image Tag:** Each build is tagged with the unique `Build.BuildId` as well as `latest`

```
main branch push
      │
      ▼
┌─────────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Stage 1   │────▶│   Stage 2   │────▶│   Stage 3   │────▶│   Stage 4   │
│    Build    │     │    Test     │     │    Push     │     │   Deploy    │
└─────────────┘     └─────────────┘     └─────────────┘     └─────────────┘
```

---

## Pipeline Stages

### Stage 1 — Build
- Installs Node.js 18
- Runs `npm install` to install dependencies
- Runs `npm run build` to produce the production React bundle
- Publishes the `build/` folder as a pipeline artifact (`react-build`)

### Stage 2 — Test
- Installs Node.js 18 and dependencies
- Runs `npm test` in CI mode (`CI=true`) with `--watchAll=false`
- Uses `--passWithNoTests` so the pipeline does not fail if no test files exist yet

### Stage 3 — Push
- Builds the Docker image using the multi-stage `Dockerfile`
- Pushes to ACR (`devopsacr1729.azurecr.io`) using service connection `acr-conn`
- Tags the image with both the `BuildId` and `latest`

### Stage 4 — Deploy
- Uses `az-conn` to run `az aks update --attach-acr` ensuring AKS can pull from ACR
- Deploys `kubernetes/deployment.yaml` and `kubernetes/service.yaml` to AKS using service connection `aks-conn`
- Substitutes the image tag with the current `BuildId` for traceability

---

## Kubernetes Manifests

### `kubernetes/deployment.yaml`
- Deploys the React app as a Kubernetes **Deployment** with **2 replicas**
- Pulls image from `devopsacr1729.azurecr.io/reactapp:latest`
- Exposes container port `80` (served by Nginx)

### `kubernetes/service.yaml`
- Creates a **LoadBalancer** Service
- Maps external port `80` to container port `80`
- Azure provisions a public IP automatically for external access

---

## Branching Policy

| Branch | Purpose | Protection |
|---|---|---|
| `main` | Production — triggers CI/CD pipeline | Require PR + 1 reviewer approval, no direct push |
| `feature/*` | New features or changes | Open — merge to main via Pull Request |

**Recommended branch policies on `main` (Azure DevOps → Repos → Branches):**
- ✅ Require a minimum number of reviewers (1)
- ✅ Check for linked work items
- ✅ Check for comment resolution
- ✅ Enforce a merge strategy (Squash or Rebase)
- ✅ Build validation — run `azure-pipelines.yml` as a required status check

---

## Local Development

```bash
# Install dependencies
npm install

# Start development server (http://localhost:3000)
npm start

# Run tests
npm test

# Build production bundle
npm run build

# Build Docker image locally
docker build -t reactapp:local .

# Run Docker container locally
docker run -p 8080:80 reactapp:local
# App available at http://localhost:8080
```
