# Build and Package Script

This script automates the deployment build process.

## What it does

1. **Builds** the Next.js app (`bun run build`)
2. **Copies** PHP files from `php/` to `out/`
3. **Creates** a `deploy.zip` file with all contents at the root level

## Usage

```bash
# Run the package script
bun run package

# Or run directly
node build-and-package.js
```

## Output

- Creates `deploy.zip` in the project root
- Ready to upload to your web host at `/dispatch-update/`

## Files Included

- All Next.js static export files from `out/`
- `proxy.php` (API proxy)
- `.htaccess` (URL rewriting rules)
