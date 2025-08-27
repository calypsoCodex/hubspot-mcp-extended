# Branch Protection Configuration Guide

## Recommended Branch Protection Rules for `main`

To complete the professional setup of this repository, configure these branch protection rules in GitHub:

### 🛡️ **Main Branch Protection Settings**

Navigate to: `https://github.com/calypsoCodex/hubspot-agentic-bridge/settings/branch_protection_rules`

#### **1. Restrict pushes that create files larger than 100MB**

- ✅ Enable

#### **2. Require a pull request before merging**

- ✅ Enable
- ✅ Require approvals: **1**
- ✅ Dismiss stale PR approvals when new commits are pushed
- ✅ Require review from code owners (if CODEOWNERS file exists)
- ❌ Restrict pushes that create files larger than 100MB (already enabled above)

#### **3. Require status checks to pass before merging**

- ✅ Enable
- ✅ Require branches to be up to date before merging
- ✅ Required status checks:
  - `test (20.x)`
  - `test (22.x)`
  - `build`
  - `docker`
  - `security`

#### **4. Require conversation resolution before merging**

- ✅ Enable

#### **5. Require signed commits**

- ⚠️ Optional (recommended for high-security environments)

#### **6. Require linear history**

- ⚠️ Optional (prevents merge commits, forces rebase/squash)

#### **7. Include administrators**

- ✅ Enable (applies rules even to repository administrators)

### 🚀 **Additional Repository Settings**

#### **Default Branch Configuration**

- Navigate to: `Settings` → `Branches` → `Default branch`
- Change from: `feature/crm-extended-objects`
- Change to: **`main`**

#### **Merge Options**

- Navigate to: `Settings` → `General` → `Pull Requests`
- ✅ Allow merge commits
- ✅ Allow squash merging (recommended as default)
- ✅ Allow rebase merging
- ✅ Always suggest updating pull request branches
- ✅ Allow auto-merge
- ✅ Automatically delete head branches

### 📊 **Why These Settings Matter**

| Setting                     | Benefit                                     |
| --------------------------- | ------------------------------------------- |
| **PR Required**             | Code review process, prevents direct pushes |
| **Status Checks**           | Ensures CI/CD passes before merge           |
| **Conversation Resolution** | All feedback addressed before merge         |
| **Branch Up-to-date**       | Prevents integration issues                 |
| **Include Administrators**  | Consistent process for all contributors     |

### 🔧 **CLI Alternative (if authenticated)**

If you have GitHub CLI configured and authenticated:

```bash
# Set branch protection (requires admin permissions)
gh api repos/:owner/:repo/branches/main/protection \
  --method PUT \
  --field required_status_checks='{"strict":true,"contexts":["test (20.x)","test (22.x)","build","docker","security"]}' \
  --field enforce_admins=true \
  --field required_pull_request_reviews='{"required_approving_review_count":1,"dismiss_stale_reviews":true}' \
  --field restrictions=null
```

### ✅ **Verification**

After configuring, verify the protection is active:

- Visit any protected branch and look for the 🛡️ shield icon
- Try to push directly to `main` (should be blocked)
- Create a test PR and verify status checks are required

### 🎯 **Result**

With these settings, your `main` branch will be:

- ✅ **Protected** from direct pushes
- ✅ **Quality-assured** through CI/CD gates
- ✅ **Review-gated** through required PR approval
- ✅ **Production-ready** with enterprise-grade controls
