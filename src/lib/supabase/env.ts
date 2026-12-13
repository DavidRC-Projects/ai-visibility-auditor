
export function getRequiredEnv(name: string): string {
    const value = process.env[name];
  
    if (!value || value.trim().length === 0) {
      throw new Error(`Missing environment variable: ${name}`);
    }
  
    return value.trim();
  }
  