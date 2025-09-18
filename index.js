// backend/index.js
const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const app = express();
// --- THIS IS THE FIX ---
// Use the port Render provides, or fall back to 8080 for local development
const port = process.env.PORT || 8080;

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Welcome to the RockOn API!');
});

app.post('/signup', async (req, res) => {
  try {
    const { email, password, fullName, role } = req.body;
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: email,
      password: password,
    });
    if (authError) return res.status(400).json({ error: authError.message });
    
    const { error: profileError } = await supabase
      .from('profiles')
      .insert({ id: authData.user.id, full_name: fullName, role: role });
    if (profileError) return res.status(400).json({ error: profileError.message });

    res.status(200).json({ message: 'User created successfully! Please check your email to verify.' });
  } catch (error) {
    res.status(500).json({ error: 'An unexpected error occurred.' });
  }
});

app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email,
      password: password,
    });
    if (error) return res.status(400).json({ error: error.message });
    res.status(200).json({ message: "Login successful!", session: data.session });
  } catch (error) {
    res.status(500).json({ error: 'An unexpected error occurred.' });
  }
});

app.listen(port, () => {
  console.log(`RockOn backend is running on port ${port}`);
});