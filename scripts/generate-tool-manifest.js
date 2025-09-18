#!/usr/bin/env node

const { spawn } = require("child_process");
const fs = require("fs");

console.log("📋 Generating updated tool manifest...");

function getToolsList() {
  return new Promise((resolve, reject) => {
    const child = spawn("node", ["build/index.js", "--stdio"], {
      stdio: ["pipe", "pipe", "pipe"],
    });

    let output = "";

    child.stdout.on("data", (data) => {
      output += data.toString();
      if (output.includes('"result"')) {
        try {
          const jsonStart = output.indexOf("{");
          const jsonResponse = output.slice(jsonStart);
          const parsed = JSON.parse(jsonResponse);
          child.kill();
          resolve(parsed.result.tools);
        } catch (e) {
          // JSON incomplete
        }
      }
    });

    child.stderr.on("data", () => {}); // Ignore stderr

    setTimeout(() => {
      child.stdin.write(
        '{"jsonrpc": "2.0", "id": 1, "method": "tools/list"}\n'
      );
    }, 100);

    setTimeout(() => {
      child.kill();
      reject(new Error("Timeout"));
    }, 15000);
  });
}

async function generateManifest() {
  try {
    console.log("🔍 Fetching current tools...");
    const tools = await getToolsList();
    console.log(`✅ Found ${tools.length} tools`);

    // Group tools by category for better organization
    const categories = {
      objects: [],
      associations: [],
      properties: [],
      schemas: [],
      quotes: [],
      invoices: [],
      services: [],
      library: [],
      other: [],
    };

    tools.forEach((tool, index) => {
      const toolInfo = {
        index: index + 1,
        name: tool.name,
        description: tool.description,
      };

      if (
        tool.name.includes("obj") ||
        tool.name.includes("contact") ||
        tool.name.includes("compan") ||
        tool.name.includes("deal")
      ) {
        categories.objects.push(toolInfo);
      } else if (tool.name.includes("assoc")) {
        categories.associations.push(toolInfo);
      } else if (tool.name.includes("prop")) {
        categories.properties.push(toolInfo);
      } else if (tool.name.includes("schema")) {
        categories.schemas.push(toolInfo);
      } else if (tool.name.includes("quote")) {
        categories.quotes.push(toolInfo);
      } else if (tool.name.includes("invoice")) {
        categories.invoices.push(toolInfo);
      } else if (tool.name.includes("service")) {
        categories.services.push(toolInfo);
      } else if (tool.name.includes("lib") || tool.name.includes("enable")) {
        categories.library.push(toolInfo);
      } else {
        categories.other.push(toolInfo);
      }
    });

    const manifest = `# Tool Manifest - HubSpot MCP Extended

**Fuente**: Generado automáticamente desde el servidor MCP
**Fecha**: ${new Date().toISOString().split("T")[0]}
**Total de herramientas**: ${tools.length}

## Resumen por Categorías

${
      Object.entries(categories)
        .map(
          ([category, toolList]) =>
            `- **${
              category.charAt(0).toUpperCase() + category.slice(1)
            }**: ${toolList.length} herramientas`
        )
        .join("\n")
    }

## Lista Completa de Herramientas

| # | Nombre de Herramienta | Descripción |
|---|----------------------|-------------|
${
      tools
        .map(
          (tool, index) =>
            `| ${index + 1} | \`${tool.name}\` | ${tool.description} |`
        )
        .join("\n")
    }

## Herramientas por Categoría

### 🏢 Objects (${categories.objects.length} herramientas)

Operaciones CRUD para objetos CRM como contactos, empresas, deals, etc.

${
      categories.objects
        .map((tool) => `- **${tool.name}**: ${tool.description}`)
        .join("\n")
    }

### 🔗 Associations (${categories.associations.length} herramientas)

Gestión de asociaciones entre objetos CRM.

${
      categories.associations
        .map((tool) => `- **${tool.name}**: ${tool.description}`)
        .join("\n")
    }

### ⚙️ Properties (${categories.properties.length} herramientas)

Gestión de propiedades de objetos CRM.

${
      categories.properties
        .map((tool) => `- **${tool.name}**: ${tool.description}`)
        .join("\n")
    }

### 📋 Schemas (${categories.schemas.length} herramientas)

Definición y gestión de esquemas de objetos.

${
      categories.schemas
        .map((tool) => `- **${tool.name}**: ${tool.description}`)
        .join("\n")
    }

### 💰 Quotes (${categories.quotes.length} herramientas)

Gestión de presupuestos y cotizaciones.

${
      categories.quotes
        .map((tool) => `- **${tool.name}**: ${tool.description}`)
        .join("\n")
    }

### 🧾 Invoices (${categories.invoices.length} herramientas)

Gestión de facturas.

${
      categories.invoices
        .map((tool) => `- **${tool.name}**: ${tool.description}`)
        .join("\n")
    }

### 🛠️ Services (${categories.services.length} herramientas)

Servicios adicionales de HubSpot.

${
      categories.services
        .map((tool) => `- **${tool.name}**: ${tool.description}`)
        .join("\n")
    }

### 📚 Library (${categories.library.length} herramientas)

Herramientas de biblioteca de objetos y habilitación.

${
      categories.library
        .map((tool) => `- **${tool.name}**: ${tool.description}`)
        .join("\n")
    }

### 🔧 Other (${categories.other.length} herramientas)

Otras herramientas y funcionalidades.

${
      categories.other
        .map((tool) => `- **${tool.name}**: ${tool.description}`)
        .join("\n")
    }

---

**Total de herramientas generadas**: ${tools.length}

---

*Este manifest fue generado automáticamente el ${new Date().toLocaleString()} usando \`scripts/generate-tool-manifest.js\`*
`;

    // Write the manifest
    fs.writeFileSync("docs/TOOL_MANIFEST_FINAL.md", manifest);
    console.log("✅ Tool manifest generated successfully");
    console.log(`📊 Total tools documented: ${tools.length}`);
    console.log("📄 File: docs/TOOL_MANIFEST_FINAL.md");
  } catch (error) {
    console.error("❌ Error generating manifest:", error.message);
    process.exit(1);
  }
}

generateManifest();
