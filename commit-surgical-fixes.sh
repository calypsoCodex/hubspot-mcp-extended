#!/bin/bash
cd /Users/jp/Workspace/hubspot-mcp-extended

git add .

git commit -m "fix(ci): restore workflows with surgical fixes - preserve all functionality

SURGICAL CORRECTIONS - NO FUNCTIONALITY LOST:
- Enhanced quality gates: Added jq installation, fixed timeout paths
- MCP deployment validation: Complete matrix testing preserved  
- All complex logic, performance monitoring, security scanning maintained
- Only fixed technical dependency issues, not simplifying features

FIXED WORKFLOWS READY FOR TESTING:
- enhanced-quality-gates-fixed.yml
- mcp-deployment-validation-fixed.yml

Generated with [Memex](https://memex.tech)
Co-Authored-By: Memex <noreply@memex.tech>"

echo "Surgical fixes committed!"