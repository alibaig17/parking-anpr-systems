-- users
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  phone VARCHAR(15),
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'resident',
  approved BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- parking_slots
CREATE TABLE parking_slots (
  id SERIAL PRIMARY KEY,
  slot_number VARCHAR(10) NOT NULL UNIQUE,
  type VARCHAR(10) NOT NULL DEFAULT 'guest',
  is_occupied BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- vehicles
CREATE TABLE vehicles (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  plate_text VARCHAR(20) NOT NULL UNIQUE,
  make VARCHAR(50),
  model VARCHAR(50),
  color VARCHAR(30),
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- guests
CREATE TABLE guests (
  id SERIAL PRIMARY KEY,
  resident_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  plate_text VARCHAR(20) NOT NULL,
  guest_name VARCHAR(100),
  phone VARCHAR(15),
  start_time TIMESTAMP WITH TIME ZONE NOT NULL,
  end_time TIMESTAMP WITH TIME ZONE NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  approved_by INTEGER REFERENCES users(id),
  parking_slot_id INTEGER REFERENCES parking_slots(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- entry_logs
CREATE TABLE entry_logs (
  id SERIAL PRIMARY KEY,
  plate_text VARCHAR(20) NOT NULL,
  vehicle_id INTEGER REFERENCES vehicles(id),
  scanned_by INTEGER REFERENCES users(id),
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT now(),
  decision VARCHAR(20) NOT NULL,
  image_url TEXT
);

-- notifications
CREATE TABLE notifications (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  payload TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);
