#!/bin/bash

ENV=$1

echo "ENV is: " $ENV

echo "Pull code..."

git pull

echo "Install dependencies..."

npm ci

echo "Deploy starting..."

npm run build

pm2 reload toronto-$ENV --update-env

echo "Deploy done."
