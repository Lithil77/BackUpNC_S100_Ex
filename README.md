# S-100 Exchange Set Builder  

The **S-100 Exchange Set Builder** is a web application that enables users to create, manage, and distribute **S-100 Exchange Sets** in compliance with **IHO S-100 standards**. It provides a structured way to handle datasets, supporting files, catalogues, and other resources, ensuring interoperability and streamlined access to nautical data products.  

---

## 📦 Contents of S-100 Exchange Set Builder  

- **Workspaces**  
  Logical units that hold resources such as certificates, signing keys, and exchange sets.  

- **Exchange Sets**  
  Bundled collections of S-100 datasets, catalogues, and supporting files prepared for distribution.  

- **Datasets**  
  Hydrographic and nautical data encoded in S-100 standard formats.  

- **Catalogues**  
  Metadata-driven catalogues that describe the contents of an exchange set for discovery and access.  

- **Supporting Files**  
  Additional files such as metadata XML, schemas, or documents required to interpret datasets.  

- **Security Assets**  
  Certificates, signing keys, and encryption keys to ensure secure and trusted exchange sets.  

- **APIs**  
  REST APIs for programmatic access, enabling automation, integration, and interoperability.  

---

## 🚀 Key Features  

- **Exchange Set Creation & Management**  
  Build, update, and manage S-100 compliant exchange sets, including datasets, catalogues, and supporting files.  

- **Workspace-Oriented Architecture**  
  Organize exchange sets and resources under logical workspaces with signing keys, certificates, and encryption assets.  

- **Spring Boot REST APIs**  
  Enterprise-grade Java Spring Boot APIs, fully documented with **Swagger/OpenAPI**, enabling automation and machine-to-machine interaction.  

- **Modern Web Interface**  
  Intuitive **React + Vite** frontend with responsive design, allowing easy browsing and management of exchange sets.  

- **Validation & Compliance**  
  Validate content against IHO S-100 metadata profiles before publishing.  

- **Security & Integrity**  
  Digital signing with X.509 certificates, encryption support, and compliance with international standards.  

- **Interoperability**  
  Designed to integrate with external S-100 navigation systems and services like **GeoServer**.  

- **Containerized Deployment**  
  Ready-to-use **Docker setup** for smooth deployment in development, testing, and production environments.  

---

## 📑 Table of Contents  

- [Background](#-background)  
- [Prerequisites](#-pre-requisites)  
- [Install](#-install-dependencies)  
- [Usage](#-usage)  
- [Docker Deployment](#-docker-deployment)  
- [License](#-license)  

---

## 📚 Background  

The **S-100 Exchange Set Builder** provides a mechanism to describe and create exchange catalogues that enable users to identify, discover, and manage the contents of exchange sets. It leverages **XML-based discovery metadata** to facilitate machine-to-machine exchange of information about geographic datasets commonly produced by hydrographic organizations.  

This project is part of the **Nautilus Cloud (NC) initiative**, aiming to build a complete suite of web, desktop, and mobile tools for managing nautical products according to international hydrographic standards.  

---

## 🖥️ Pre-requisites  

1. **Node.js & npm**  
   Ensure you have Node.js installed, as React projects rely on it to manage dependencies and run scripts.  

   ```sh
   $ node -v
   $ npm -v 
   ```  

2. **Git (Optional but Recommended)**  
   For cloning the project repository and managing version control.  

   [Download Git](https://git-scm.com/)  

   ```sh
   $ git --version 
   ```  

3. **Code Editor**  
   Use a modern code editor like **Visual Studio Code** for an enhanced development experience.  

4. **Docker**  
   For containerized deployment and dependency management.  
   👉 [Download Docker](https://www.docker.com/)  

5. **Environment Variables**  
   Configure `.env.development` and `.env.production` with API and service URLs.  

---

## ⬇️ Install Dependencies  

Clone the repository and install dependencies:  

```sh
$ git clone https://github.com/vdamodhar/NC_S100-Exchangeset-Builder-App.git
$ cd NC_S100-ExchangeSet-Builder-App
$ npm install
``` 

---

## 🛠️ Usage  

- **Frontend Development Mode**  
  ```sh
  $ npm run dev
  ```  

- **Frontend Production Build**  
  ```sh
  $ npm run build
  ```   

### 🔧 Environment Config  

- **Development (`.env.development`)**  
  ```env
  VITE_S100_EXCHNAGESET_BUILDER_API_BASE_URL=http://18.135.72.35:8080/xchg-7.2/v7.2
  ```  

- **Production (`.env.production`)**  
  ```env
  VITE_S100_EXCHNAGESET_BUILDER_API_BASE_URL=http://18.135.72.35:8080/xchg-7.2/v7.2
  ```  

---

## 🐳 Docker Deployment  

1. **Build the Docker Image**  
   ```sh
   docker build -t s100-exchangeset-builder .
   ```  

2. **Run the Docker Container**  
   ```sh
   docker run -d -p 8080:8080 --name s100-builder s100-exchangeset-builder
   ```  

3. **Verify Running Containers**  
   ```sh
   docker ps
   ```  

4. **Access Application**  
   - UI: [http://localhost:3026](http://localhost:3026)  
   - API: [http://18.135.72.35:8080/xchg-7.2/v7.2](http://18.135.72.35:8080/xchg-7.2/v7.2)  

---

## 📄 License  

This project is licensed under the **MIT License** – see the [LICENSE](LICENSE) file for details.  
