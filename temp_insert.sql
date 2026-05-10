-- Insertar Rooms
INSERT INTO "Room" (id, name, description, image, "order") VALUES
  ('11111111-1111-1111-1111-111111111111', 'Sala de Inicio', 'La primera sala del juego', 'room1.jpg', 1),
  ('22222222-2222-2222-2222-222222222222', 'Laboratorio', 'Un laboratorio misterioso', 'lab.jpg', 2),
  ('33333333-3333-3333-3333-333333333333', 'Biblioteca', 'Una biblioteca antigua', 'library.jpg', 3),
  ('44444444-4444-4444-4444-444444444444', 'Cueva Oscura', 'Una cueva llena de secretos', 'cave.jpg', 4);

-- Insertar Puzzles
INSERT INTO "Puzzle" (id, question, answer, "coinsReward", "roomId") VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '¿Cuántos días tiene un año bisiesto?', '366', 50, '11111111-1111-1111-1111-111111111111'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '¿Cuál es la capital de Francia?', 'París', 100, '22222222-2222-2222-2222-222222222222'),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', '¿Quién escribió Don Quijote?', 'Cervantes', 150, '33333333-3333-3333-3333-333333333333'),
  ('dddddddd-dddd-dddd-dddd-dddddddddddd', '¿Qué elemento tiene el símbolo Au?', 'Oro', 200, '44444444-4444-4444-4444-444444444444');

-- Insertar Usuarios
INSERT INTO "User" (id, "user", password, correo, carrera, level, coins) VALUES
  ('u1111111-1111-1111-1111-111111111111', 'player1', 'password123', 'player1@test.com', 'Ingeniería', '1', '100'),
  ('u2222222-2222-2222-2222-222222222222', 'player2', 'password123', 'player2@test.com', 'Medicina', '2', '250');

-- Insertar Misiones
INSERT INTO misiones (id, name, description, coins) VALUES
  ('m1111111-1111-1111-1111-111111111111', 'Completar primer nivel', 'Termina la Sala de Inicio', '50'),
  ('m2222222-2222-2222-2222-222222222222', 'Resolver 3 puzzles', 'Resuelve cualquier 3 puzzles', '100'),
  ('m3333333-3333-3333-3333-333333333333', 'Coleccionar monedas', 'Obtén 500 monedas', '200');