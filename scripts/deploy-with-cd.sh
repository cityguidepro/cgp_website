#!/bin/bash

ENV=$1

echo "ENV is: " $ENV

echo "Install dependencies..."

npm ci

echo "Deploy starting..."

rm -rf .next

mv temp .next

pm2 reload toronto-$ENV --update-env

echo "Deploy done."
