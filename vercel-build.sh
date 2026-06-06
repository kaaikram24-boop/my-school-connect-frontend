#!/bin/bash
echo "Installing dependencies..."
npm install --legacy-peer-deps --force
echo "Building..."
npm run build
echo "Build completed!"