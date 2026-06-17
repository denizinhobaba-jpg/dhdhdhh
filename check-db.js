const { createClient } = require("@supabase/supabase-js");
const fs = require("fs");
const path = require("path");
const envPath = path.join(__dirname, ".env.local");

const envContent = fs.readFileSync(envPath, "utf8");
const env = {};
envContent.split("\n").forEach((line) => {
  const match = line.match(/^\s*([^#=]+)\s*=\s*(.*)$/);
  if (match) {
    const key = match[1].trim();
    let val = match[2].trim();
    if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1);
    env[key] = val;
  }
});

const url = env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(url, anonKey);

async function inspectTables() {
  const tables = ["users", "projects", "tasks", "incoming_requests"];
  console.log("Inspecting tables using Select queries...");

  for (const table of tables) {
    console.log(`\n--- Inspecting Table: ${table} ---`);
    const { data, error } = await supabase.from(table).select("*").limit(1);
    
    if (error) {
      console.log(`Error querying ${table}:`, error.message);
      // Let's try select() with no limit or check if table doesn't exist
    } else {
      console.log(`Successfully queried ${table}.`);
      if (data && data.length > 0) {
        console.log("Columns (keys of first row):", Object.keys(data[0]));
        console.log("Sample Row:", data[0]);
      } else {
        console.log("Table is empty, but we can query it! Let's try to fetch its structure by selecting a non-existent column to see the DB error, or maybe it works.");
        // Since it's empty, the keys are not visible in results. Let's trigger a PostgREST error to see the columns, or just try to insert/select.
        // Actually, we can try to select a random column name to see if it lists valid columns in the error!
        const { error: err2 } = await supabase.from(table).select("non_existent_column_name_xyz");
        if (err2) {
          console.log(`Error message for invalid column:`, err2.message);
        }
      }
    }
  }
}

inspectTables();
