// backend/index.js
const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const app = express();
const port = 8080;

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => { res.send('Welcome to the RockOn API!')});
app.post('/signup', async (req, res) => { /* ... same as before ... */ });
app.post('/login', async (req, res) => { /* ... same as before ... */ });
app.post('/venues', async (req, res) => { /* ... same as before ... */ });


// --- NEW PROTECTED ENDPOINT TO CREATE AN EVENT ---
app.post('/events', async (req, res) => {
  try {
    // 1. Authenticate the user with their token
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Authentication required.' });

    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    if (userError) return res.status(401).json({ error: userError.message });

    // 2. Check the user's role from our 'profiles' table
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();
    if (profileError) return res.status(500).json({ error: 'Could not verify user role.' });

    // 3. Authorize: Only allow 'musician' role
    if (profile.role !== 'musician') {
      return res.status(403).json({ error: 'You are not authorized to create an event.' });
    }

    // 4. If authorized, create the new event
    const { event_name, event_date } = req.body;
    const { data: newEvent, error: insertError } = await supabase
      .from('events')
      .insert({
        event_name,
        event_date,
        musician_id: user.id // Link the event to the logged-in musician
      })
      .select()
      .single();

    if (insertError) return res.status(400).json({ error: insertError.message });
    
    res.status(200).json({ message: "Event created successfully!", event: newEvent });

  } catch (error) {
    res.status(500).json({ error: 'An unexpected error occurred.' });
  }
});


app.listen(port, () => {
  console.log(`RockOn backend is running on port ${port}`);
});