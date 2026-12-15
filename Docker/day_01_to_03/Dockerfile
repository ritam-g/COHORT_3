
# 1. Get Node.js 22 with lightweight Alpine Linux
FROM node:22-alpine

# 2. Set working directory inside the Docker image
WORKDIR /app

# 3. Copy package.json and package-lock.json
#    from our computer into /app
COPY package*.json ./

# 4. Install all project dependencies inside Docker
RUN npm install

# 5. Copy the remaining project files into /app
COPY . .

# 6. Compile TypeScript into JavaScript (dist folder)
RUN npm run build

# 7. Document that our application uses port 3000
EXPOSE 3000

# 8. Start the Express server when the container runs
CMD ["npm", "run", "dev"]
