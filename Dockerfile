# Official Playwright image: Node.js, browsers and system dependencies included.
# The version must match @playwright/test in package.json.
FROM mcr.microsoft.com/playwright:v1.65.2-noble

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

ENV CI=true

CMD ["npx", "playwright", "test"]
