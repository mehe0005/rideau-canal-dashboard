# Rideau Canal Dashboard

## Overview

A web dashboard that displays simulated environmental data from three Rideau Canal locations.

## Features

- Displays data from three sensor locations.
- Shows overall and location-specific safety statuses.
- Displays ice thickness and surface temperature.
- Shows historical trends for the last hour.
- Automatically refreshes every 30 seconds.

## Technologies

- Node.js
- Express
- HTML, CSS and JavaScript
- Chart.js
- Azure Cosmos DB
- Azure App Service

## Installation

```bash
npm install
```

## Configuration

Create a `.env` file using `.env.example` and configure the Cosmos DB connection settings.

## Run Locally

```bash
npm start
```

Open the local address shown in the terminal.

## Deployment

The dashboard is deployed using Azure App Service.

**Live Dashboard:**  
https://rideau-canal-dashboard-nm-g9gfe9hga5gsb2fm.belgiumcentral-01.azurewebsites.net

## Note

The dashboard displays simulated sensor readings and is intended for project demonstration purposes.
