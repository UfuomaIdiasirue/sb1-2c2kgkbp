/*
  # Complete SootheScript Feature Database Schema

  1. New Tables
    - `soothe_scripts`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `original_emotion` (text, user's raw emotional input)
      - `emotion_category` (text, detected emotion type)
      - `sentiment_score` (numeric, -1 to 1 scale)
      - `generated_story` (text, AI-generated soothing story)
      - `story_theme` (text, theme used for story)
      - `is_saved` (boolean, user saved status)
      - `is_shared` (boolean, sharing status)
      - `user_rating` (integer, 1-5 star rating)
      - `created_at` (timestamp)

    - `story_templates`
      - `id` (uuid, primary key)
      - `theme_name` (text, template theme)
      - `emotion_category` (text, target emotion)
      - `template_structure` (jsonb, story structure)
      - `imagery_bank` (text array, calming imagery)
      - `character_types` (text array, supportive characters)
      - `narrative_arcs` (text array, story progressions)
      - `is_active` (boolean, template status)

    - `emotion_analytics`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `emotion_category` (text, emotion type)
      - `sentiment_score` (numeric, average sentiment)
      - `frequency_count` (integer, occurrence count)
      - `last_occurrence` (timestamp, most recent)
      - `improvement_trend` (numeric, trend indicator)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their own data
    - Public read access for story templates

  3. Sample Data
    - Pre-populate story templates for different emotions
    - Include rich narrative structures and imagery banks
*/

-- Create soothe_scripts table
CREATE TABLE IF NOT EXISTS soothe_scripts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  original_emotion text NOT NULL,
  emotion_category text NOT NULL DEFAULT 'neutral',
  sentiment_score numeric DEFAULT 0,
  generated_story text NOT NULL,
  story_theme text NOT NULL DEFAULT 'hope',
  is_saved boolean DEFAULT false,
  is_shared boolean DEFAULT false,
  user_rating integer CHECK (user_rating >= 1 AND user_rating <= 5),
  created_at timestamptz DEFAULT now()
);

-- Create story_templates table
CREATE TABLE IF NOT EXISTS story_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  theme_name text NOT NULL,
  emotion_category text NOT NULL,
  template_structure jsonb NOT NULL DEFAULT '{}',
  imagery_bank text[] DEFAULT '{}',
  character_types text[] DEFAULT '{}',
  narrative_arcs text[] DEFAULT '{}',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Create emotion_analytics table
CREATE TABLE IF NOT EXISTS emotion_analytics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  emotion_category text NOT NULL,
  sentiment_score numeric DEFAULT 0,
  frequency_count integer DEFAULT 1,
  last_occurrence timestamptz DEFAULT now(),
  improvement_trend numeric DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, emotion_category)
);

-- Enable RLS
ALTER TABLE soothe_scripts ENABLE ROW LEVEL SECURITY;
ALTER TABLE story_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE emotion_analytics ENABLE ROW LEVEL SECURITY;

-- RLS Policies for soothe_scripts
CREATE POLICY "Users can manage own soothe scripts"
  ON soothe_scripts
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for story_templates (public read, admin write)
CREATE POLICY "Anyone can read active story templates"
  ON story_templates
  FOR SELECT
  TO authenticated, anon
  USING (is_active = true);

-- RLS Policies for emotion_analytics
CREATE POLICY "Users can manage own emotion analytics"
  ON emotion_analytics
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Insert sample story templates
INSERT INTO story_templates (theme_name, emotion_category, template_structure, imagery_bank, character_types, narrative_arcs) VALUES
(
  'Garden of Hope',
  'sadness',
  '{
    "opening": "In a quiet garden where tears water the soil of transformation,",
    "transition": "your sadness becomes the gentle rain that nourishes new growth...",
    "resolution": "Every tear you shed plants a seed of wisdom, and from this sacred ground, beautiful flowers of resilience will bloom."
  }',
  ARRAY[
    'a moonlit garden where silver tears become dewdrops on rose petals',
    'a peaceful meadow where gentle rain nurtures wildflowers',
    'a serene pond reflecting the soft light of dawn',
    'a quiet forest grove where ancient trees whisper comfort'
  ],
  ARRAY[
    'a wise gardener who tends to broken hearts',
    'a gentle spirit who collects tears and turns them into pearls',
    'a compassionate guide who walks beside you in darkness',
    'a nurturing presence who sees beauty in your vulnerability'
  ],
  ARRAY[
    'transformation through acceptance',
    'finding light in the darkness',
    'growth through gentle healing',
    'discovering inner strength through softness'
  ]
),
(
  'Ocean of Calm',
  'anxiety',
  '{
    "opening": "Imagine standing at the edge of a vast, peaceful ocean where your worries are like waves,",
    "transition": "each anxious thought rises and falls with the natural rhythm of the tides...",
    "resolution": "You are the eternal shore, unchanged by the temporary storms, always returning to peace."
  }',
  ARRAY[
    'a lighthouse sending beams of calm through stormy seas',
    'a peaceful beach where waves gently wash away worries',
    'a serene harbor where boats find safe refuge',
    'a crystal-clear lagoon reflecting infinite sky'
  ],
  ARRAY[
    'a wise lighthouse keeper who guides ships to safety',
    'a gentle sea captain who navigates through any storm',
    'a peaceful mermaid who sings songs of tranquility',
    'a steady anchor that keeps you grounded in turbulent waters'
  ],
  ARRAY[
    'finding stillness within movement',
    'discovering your unshakeable center',
    'learning to flow with life''s rhythms',
    'embracing the power of presence'
  ]
),
(
  'Mountain Resilience',
  'stress',
  '{
    "opening": "You are like a majestic mountain, strong and enduring, where the pressures of life are merely weather patterns,",
    "transition": "storms may rage around your peaks, but your foundation remains unshakeable...",
    "resolution": "Every challenge only reveals more of your incredible strength, and from your summit, you see endless possibilities."
  }',
  ARRAY[
    'a snow-capped peak touching the clouds with dignity',
    'a sturdy mountain path leading to breathtaking views',
    'a peaceful alpine meadow where wildflowers dance in the breeze',
    'a crystal mountain stream flowing with purpose and grace'
  ],
  ARRAY[
    'a wise mountain guide who knows every path to the summit',
    'a strong sherpa who carries your burdens with ease',
    'a patient climber who celebrates every step forward',
    'a mountain spirit who whispers encouragement in the wind'
  ],
  ARRAY[
    'building unshakeable inner strength',
    'finding perspective through elevation',
    'discovering resilience through endurance',
    'celebrating the journey as much as the destination'
  ]
),
(
  'Forest of Renewal',
  'anger',
  '{
    "opening": "Your anger is like a powerful fire in an ancient forest,",
    "transition": "this flame burns away what no longer serves you, clearing space for new growth...",
    "resolution": "From the ashes of your frustration, magnificent new possibilities emerge, stronger and more beautiful than before."
  }',
  ARRAY[
    'a phoenix rising from golden flames with renewed purpose',
    'a forest clearing where sunlight streams through after a storm',
    'a blacksmith''s forge where raw metal becomes beautiful art',
    'a campfire where stories of transformation are shared'
  ],
  ARRAY[
    'a skilled blacksmith who shapes raw energy into tools of change',
    'a wise phoenix who teaches the art of renewal',
    'a patient forest guardian who tends to cycles of growth',
    'a master alchemist who transforms base emotions into gold'
  ],
  ARRAY[
    'channeling passion into positive action',
    'transforming destruction into creation',
    'finding power in controlled release',
    'discovering the gift within the challenge'
  ]
),
(
  'Starlight Journey',
  'loneliness',
  '{
    "opening": "In the vast cosmos of existence, you are a unique and brilliant star,",
    "transition": "though space seems empty, you are connected to every other light in the universe...",
    "resolution": "Your light reaches across infinite distances, touching other souls and reminding them they are not alone."
  }',
  ARRAY[
    'a constellation where every star has its perfect place',
    'a cosmic dance where celestial bodies move in harmony',
    'a nebula where new stars are born from stardust',
    'a galaxy where light travels across time to connect distant worlds'
  ],
  ARRAY[
    'a cosmic guide who maps the connections between all souls',
    'a star whisperer who translates the language of light',
    'a celestial navigator who finds paths through the darkness',
    'a universe keeper who tends to the bonds between all beings'
  ],
  ARRAY[
    'discovering your place in the cosmic web',
    'finding connection across apparent distance',
    'recognizing your unique light and purpose',
    'understanding that separation is an illusion'
  ]
),
(
  'River of Peace',
  'neutral',
  '{
    "opening": "Your feelings flow like a gentle river through the landscape of your life,",
    "transition": "carrying both storms and sunshine, both challenges and gifts...",
    "resolution": "Trust the current of your experience; it knows exactly where you need to go, and peace awaits at every bend."
  }',
  ARRAY[
    'a meandering river reflecting the colors of sunset',
    'a peaceful waterfall cascading into a crystal pool',
    'a quiet stream flowing through a sun-dappled forest',
    'a wide river delta where all waters find their way to the sea'
  ],
  ARRAY[
    'a wise river guide who knows every current and eddy',
    'a gentle boat captain who navigates with trust and patience',
    'a water spirit who dances with the flow of life',
    'a peaceful fisherman who finds wisdom in stillness'
  ],
  ARRAY[
    'learning to flow with life''s natural rhythms',
    'finding peace in the journey itself',
    'trusting the wisdom of your own current',
    'discovering that all rivers lead to the ocean of love'
  ]
);