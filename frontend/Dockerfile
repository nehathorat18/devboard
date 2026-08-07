# Goal: run the React frontend in dev mode inside a container

# Use the official Node.js image as the build/runtime environment
FROM node:24

# Set the working directory inside the container
WORKDIR /app

# Copy only dependency files first (better layer caching —
# dependencies only get reinstalled if package.json/package-lock.json change)
COPY package.json package-lock.json ./
RUN npm install --legacy-peer-deps

# Copy the rest of the source code
COPY . .

# Document the port the Vite dev server listens on
EXPOSE 5173

# Start the Vite dev server when the container runs
CMD ["npm","run","dev"]