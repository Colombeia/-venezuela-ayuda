-- Habilitar PostGIS para búsquedas geoespaciales
CREATE EXTENSION IF NOT EXISTS postgis;

-- Tabla principal de centros
CREATE TABLE centros (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nombre TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('acopio', 'institucion', 'servicio', 'otro')),
  direccion TEXT,
  ubicacion GEOGRAPHY(POINT, 4326),
  pais TEXT NOT NULL DEFAULT 'Venezuela',
  estado TEXT,
  ciudad TEXT,
  contacto JSONB DEFAULT '{}',
  descripcion TEXT,
  verificado BOOLEAN DEFAULT FALSE,
  creado_por UUID REFERENCES auth.users(id),
  creado_en TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índice geoespacial para búsquedas "cerca de mí"
CREATE INDEX idx_centros_ubicacion ON centros USING GIST (ubicacion);

-- Índices para filtros comunes
CREATE INDEX idx_centros_pais ON centros(pais);
CREATE INDEX idx_centros_tipo ON centros(tipo);
CREATE INDEX idx_centros_verificado ON centros(verificado);

-- RLS (Row Level Security)
ALTER TABLE centros ENABLE ROW LEVEL SECURITY;

-- Políticas: lectura pública para centros verificados
CREATE POLICY "Lectura pública centros verificados"
  ON centros FOR SELECT
  USING (verificado = TRUE);

-- Políticas: usuarios autenticados pueden insertar (pendientes de verificación)
CREATE POLICY "Insertar centros autenticados"
  ON centros FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Políticas: admins pueden ver/editar todo
CREATE POLICY "Admin acceso total"
 
  ON centros FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE id = auth.uid()
      AND raw_user_meta_data->>'role' = 'admin'
    )
  );

-- Función para búsqueda por proximidad
CREATE OR REPLACE FUNCTION buscar_centros_cercanos(
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  radio_metros INT DEFAULT 50000,
  filtro_pais TEXT DEFAULT NULL,
  filtro_tipo TEXT DEFAULT NULL
)
RETURNS TABLE (
  id UUID,
  nombre TEXT,
  tipo TEXT,
  direccion TEXT,
  pais TEXT,
  estado TEXT,
  ciudad TEXT,
  contacto JSONB,
  descripcion TEXT,
  verificado BOOLEAN,
  distancia_metros DOUBLE PRECISION
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    c.id,
    c.nombre,
    c.tipo,
    c.direccion,
    c.pais,
    c.estado,
    c.ciudad,
    c.contacto,
    c.descripcion,
    c.verificado,
    ST_Distance(c.ubicacion, ST_MakePoint(lng, lat)::GEOGRAPHY) AS distancia_metros
  FROM centros c
  WHERE c.verificado = TRUE
    AND ST_DWithin(c.ubicacion, ST_MakePoint(lng, lat)::GEOGRAPHY, radio_metros)
    AND (filtro_pais IS NULL OR c.pais = filtro_pais)
    AND (filtro_tipo IS NULL OR c.tipo = filtro_tipo)
  ORDER BY c.ubicacion <-> ST_MakePoint(lng, lat)::GEOGRAPHY
  LIMIT 50;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Datos de ejemplo: 3 países, 3 organizaciones cada uno
INSERT INTO centros (nombre, tipo, direccion, ubicacion, pais, estado, ciudad, contacto, descripcion, verificado) VALUES
-- VENEZUELA
('Cruz Roja Venezolana - Caracas', 'institucion', 'Av. Universidad, Edif. Cruz Roja, Piso 2', ST_MakePoint(-66.9107, 10.4806)::GEOGRAPHY, 'Venezuela', 'Distrito Capital', 'Caracas', '{"telefono": "+58-212-575-1515", "email": "caracas@cruzroja.org.ve", "web": "https://cruzroja.org.ve", "horario": "Lun-Vie 8:00-16:00"}', 'Sede principal de la Cruz Roja Venezolana en Caracas. Atención médica, primeros auxilios, donación de sangre y respuesta a emergencias.', TRUE),
('Médicos Sin Fronteras - Maracaibo', 'servicio', 'Calle 72, Sector La Limpia, Clínica MSF', ST_MakePoint(-71.6125, 10.6545)::GEOGRAPHY, 'Venezuela', 'Zulia', 'Maracaibo', '{"telefono": "+58-261-752-3000", "email": "maracaibo@msf.org", "web": "https://msf.org.ve", "horario": "24/7 Emergencias"}', 'Clínica de Médicos Sin Fronteras en Maracaibo. Atención médica gratuita, salud materno-infantil, enfermedades infecciosas.', TRUE),
('Rotary Club Caracas - Centro de Acopio', 'acopio', 'Av. Francisco de Miranda, Centro Comercial CT, Nivel 3', ST_MakePoint(-66.8500, 10.5000)::GEOGRAPHY, 'Venezuela', 'Miranda', 'Los Teques', '{"telefono": "+58-212-234-5678", "email": "rotarycaracas@gmail.com", "web": "https://rotarycaracas.org", "horario": "Lun-Sáb 9:00-18:00"}', 'Centro de acopio del Rotary Club Caracas para recolectar alimentos, medicinas, ropa y artículos de primera necesidad.', TRUE),

-- COLOMBIA
('Cruz Roja Colombiana - Bogotá', 'institucion', 'Carrera 14 # 80-50, Chapinero', ST_MakePoint(-74.0570, 4.6483)::GEOGRAPHY, 'Colombia', 'Cundinamarca', 'Bogotá', '{"telefono": "+57-1-244-4444", "email": "bogota@cruzrojacolombiana.org", "web": "https://cruzrojacolombiana.org", "horario": "Lun-Vie 8:00-17:00"}', 'Sede nacional de la Cruz Roja Colombiana. Servicios de sangre, primeros auxilios, gestión de riesgo y ayuda humanitaria.', TRUE),
('Médicos Sin Fronteras - Medellín', 'servicio', 'Calle 10 # 35-20, El Poblado, Clínica MSF', ST_MakePoint(-75.5636, 6.2097)::GEOGRAPHY, 'Colombia', 'Antioquia', 'Medellín', '{"telefono": "+57-4-448-9000", "email": "medellin@msf.org", "web": "https://msf.org.co", "horario": "Lun-Vie 8:00-16:00"}', 'Proyectos de MSF en Medellín: salud mental, migrantes, víctimas de violencia y enfermedades olvidadas.', TRUE),
('Rotary Club Bogotá - Acopio Emergencia', 'acopio', 'Calle 93 # 13-25, Chicó, Salón Rotary', ST_MakePoint(-74.0450, 4.6600)::GEOGRAPHY, 'Colombia', 'Cundinamarca', 'Bogotá', '{"telefono": "+57-1-616-7890", "email": "acopio@rotarybogota.org", "web": "https://rotarybogota.org", "horario": "Lun-Vie 9:00-17:00"}', 'Punto de acopio del Rotary Club Bogotá para emergencias. Recepción de kits de higiene, alimentos no perecederos, agua.', TRUE),

-- PANAMÁ
('Cruz Roja Panameña - Ciudad de Panamá', 'institucion', 'Vía España, Edificio Cruz Roja, Piso 4', ST_MakePoint(-79.5199, 8.9824)::GEOGRAPHY, 'Panamá', 'Panamá', 'Ciudad de Panamá', '{"telefono": "+507-227-1122", "email": "info@cruzrojapanama.org", "web": "https://cruzrojapanama.org", "horario": "Lun-Vie 8:00-16:00"}', 'Sede principal de la Cruz Roja de Panamá. Gestión de desastres, servicios de sangre, capacitación en primeros auxilios.', TRUE),
('Médicos Sin Fronteras - Panamá', 'servicio', 'Calle 50, Edificio Omega Tower, Oficina 1201', ST_MakePoint(-79.5350, 8.9950)::GEOGRAPHY, 'Panamá', 'Panamá', 'Ciudad de Panamá', '{"telefono": "+507-302-4500", "email": "panama@msf.org", "web": "https://msf.org.pa", "horario": "Lun-Vie 9:00-17:00"}', 'Oficina regional de MSF para Centroamérica. Coordinación de proyectos médicos, respuesta a emergencias, migración.', TRUE),
('Rotary Club Panamá - Centro Acopio', 'acopio', 'Vía Israel, Plaza Edison, Local 15', ST_MakePoint(-79.5100, 9.0100)::GEOGRAPHY, 'Panamá', 'Panamá', 'Ciudad de Panamá', '{"telefono": "+507-269-8877", "email": "ayuda@rotarypanama.org", "web": "https://rotarypanama.org", "horario": "Lun-Sáb 10:00-18:00"}', 'Centro de acopio del Rotary Club de Panamá. Recolección y distribución de ayuda humanitaria para emergencias nacionales.', TRUE);