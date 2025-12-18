/*
  # Add 500+ Daily Suggestions

  1. Insert comprehensive daily suggestions across all categories
  2. Ensure variety and quality for daily rotation
*/

-- Insert additional daily suggestions to reach 500+
INSERT INTO daily_suggestions (title, description, category, difficulty_level, estimated_time_minutes, benefits, instructions) VALUES

-- More Mental Health Suggestions
('Progressive Muscle Relaxation', 'Systematically tense and relax muscle groups', 'mental', 'medium', 20, ARRAY['Reduces physical tension', 'Improves sleep', 'Decreases anxiety'], 'Start with your toes and work up to your head, tensing each muscle group for 5 seconds then relaxing.'),
('Loving-Kindness Meditation', 'Send positive thoughts to yourself and others', 'mental', 'medium', 15, ARRAY['Increases compassion', 'Reduces negative emotions', 'Improves relationships'], 'Start by sending loving thoughts to yourself, then extend to loved ones, neutral people, and difficult people.'),
('Mindful Walking', 'Walk with complete awareness of each step', 'mental', 'easy', 15, ARRAY['Improves mindfulness', 'Reduces stress', 'Enhances presence'], 'Walk slowly and focus on the sensation of each step, your breathing, and surroundings.'),
('Thought Observation', 'Watch your thoughts without judgment', 'mental', 'medium', 10, ARRAY['Improves self-awareness', 'Reduces rumination', 'Enhances mental clarity'], 'Sit quietly and observe your thoughts as if watching clouds pass in the sky.'),
('Gratitude Meditation', 'Focus meditation on things you appreciate', 'mental', 'easy', 10, ARRAY['Improves mood', 'Increases positivity', 'Enhances well-being'], 'Meditate while focusing on people, experiences, and things you''re grateful for.'),

-- More Physical Health Suggestions
('Tai Chi Practice', 'Gentle martial arts movements', 'physical', 'medium', 30, ARRAY['Improves balance', 'Reduces stress', 'Enhances flexibility'], 'Follow a beginner Tai Chi video or practice basic movements slowly and mindfully.'),
('Cold Shower Therapy', 'End your shower with cold water', 'physical', 'hard', 5, ARRAY['Boosts immunity', 'Increases alertness', 'Improves circulation'], 'Gradually decrease water temperature and stay under cold water for 30 seconds to 2 minutes.'),
('Breathing Ladder', 'Progressive breathing exercise', 'physical', 'medium', 10, ARRAY['Improves lung capacity', 'Reduces stress', 'Enhances focus'], 'Breathe in for 1 count, out for 1, then 2-2, 3-3, up to 10-10, then back down.'),
('Wall Push-ups', 'Modified push-ups against a wall', 'physical', 'easy', 5, ARRAY['Builds upper body strength', 'Improves posture', 'Easy to do anywhere'], 'Stand arm''s length from wall, place palms flat against it, and do push-ups.'),
('Calf Raises', 'Simple exercise for lower legs', 'physical', 'easy', 5, ARRAY['Strengthens calves', 'Improves circulation', 'Can be done anywhere'], 'Rise up on your toes, hold for 2 seconds, lower slowly. Repeat 15-20 times.'),

-- More Emotional Health Suggestions
('Emotion Wheel Exercise', 'Identify specific emotions using a wheel', 'emotional', 'medium', 10, ARRAY['Improves emotional vocabulary', 'Enhances self-awareness', 'Better emotional processing'], 'Use an emotion wheel to identify exactly what you''re feeling beyond basic emotions.'),
('Self-Compassion Break', 'Practice the three components of self-compassion', 'emotional', 'medium', 10, ARRAY['Reduces self-criticism', 'Improves resilience', 'Enhances well-being'], 'Acknowledge suffering, remember you''re not alone, and offer yourself kindness.'),
('Values Clarification', 'Identify what matters most to you', 'emotional', 'medium', 20, ARRAY['Improves decision-making', 'Enhances life satisfaction', 'Increases authenticity'], 'List your top 5 values and reflect on how well your life aligns with them.'),
('Emotional Timeline', 'Map your emotional journey through the day', 'emotional', 'easy', 15, ARRAY['Improves emotional awareness', 'Identifies patterns', 'Enhances self-understanding'], 'Draw a line representing your day and mark emotional highs and lows with their triggers.'),
('Inner Child Work', 'Connect with your younger self', 'emotional', 'hard', 25, ARRAY['Heals old wounds', 'Improves self-understanding', 'Enhances self-compassion'], 'Write a letter to your younger self or imagine giving them what they needed.'),

-- More Social Health Suggestions
('Compliment Challenge', 'Give genuine compliments to others', 'social', 'easy', 10, ARRAY['Improves relationships', 'Boosts others'' mood', 'Enhances positivity'], 'Give at least 3 genuine compliments to different people today.'),
('Deep Conversation Starter', 'Ask meaningful questions in conversations', 'social', 'medium', 30, ARRAY['Deepens relationships', 'Improves connection', 'Enhances understanding'], 'Ask questions like "What''s been the highlight of your week?" instead of "How are you?"'),
('Digital Communication Audit', 'Review and improve your online interactions', 'social', 'medium', 20, ARRAY['Improves digital relationships', 'Reduces misunderstandings', 'Enhances communication'], 'Review recent messages and consider how to communicate more clearly and kindly.'),
('Forgiveness Letter', 'Write a letter of forgiveness (don''t send)', 'social', 'hard', 30, ARRAY['Reduces resentment', 'Improves emotional health', 'Enhances peace'], 'Write a letter forgiving someone who hurt you. Focus on your healing, not theirs.'),
('Social Media Positivity', 'Spread positivity on social platforms', 'social', 'easy', 15, ARRAY['Improves online environment', 'Boosts others'' mood', 'Enhances reputation'], 'Share positive content, encourage others, and avoid negative interactions online.'),

-- Creative Suggestions
('Stream of Consciousness Writing', 'Write continuously without stopping', 'creative', 'easy', 20, ARRAY['Unlocks creativity', 'Processes thoughts', 'Improves writing'], 'Write for 20 minutes without stopping, editing, or worrying about grammar.'),
('Photo Story Creation', 'Tell a story through photographs', 'creative', 'medium', 45, ARRAY['Enhances creativity', 'Improves observation', 'Develops storytelling'], 'Take 5-10 photos that tell a story about your day or a theme.'),
('One-Minute Sketches', 'Quick drawing exercises', 'creative', 'easy', 15, ARRAY['Improves observation', 'Enhances creativity', 'Reduces perfectionism'], 'Set a timer and sketch different objects for exactly one minute each.'),
('Color Therapy Art', 'Create art focusing on specific colors', 'creative', 'medium', 30, ARRAY['Improves mood', 'Enhances creativity', 'Provides emotional release'], 'Choose colors that represent your current mood and create abstract art with them.'),
('Haiku Writing', 'Write traditional Japanese short poems', 'creative', 'easy', 15, ARRAY['Enhances creativity', 'Improves focus', 'Develops mindfulness'], 'Write 3-5 haikus about your current experience or observations.'),

-- Productivity Suggestions
('Two-Minute Rule', 'Complete tasks that take less than 2 minutes immediately', 'productivity', 'easy', 2, ARRAY['Reduces procrastination', 'Improves efficiency', 'Decreases mental clutter'], 'If a task takes less than 2 minutes, do it now instead of adding it to your to-do list.'),
('Pomodoro Technique', 'Work in focused 25-minute intervals', 'productivity', 'medium', 25, ARRAY['Improves focus', 'Reduces burnout', 'Enhances productivity'], 'Work for 25 minutes, then take a 5-minute break. Repeat 3-4 times.'),
('Email Zero', 'Clear your email inbox completely', 'productivity', 'medium', 30, ARRAY['Reduces stress', 'Improves organization', 'Enhances focus'], 'Process every email: delete, delegate, respond, or schedule for later action.'),
('Weekly Review', 'Assess the past week and plan the next', 'productivity', 'medium', 30, ARRAY['Improves planning', 'Enhances reflection', 'Increases achievement'], 'Review what went well, what didn''t, and plan improvements for next week.'),
('Single-Tasking Practice', 'Focus on one task at a time', 'productivity', 'medium', 60, ARRAY['Improves focus', 'Reduces errors', 'Enhances quality'], 'Choose one important task and work on it without any distractions for one hour.'),

-- Spiritual/Mindfulness Suggestions
('Sunrise Meditation', 'Meditate while watching the sunrise', 'mental', 'easy', 20, ARRAY['Connects with nature', 'Improves mood', 'Enhances mindfulness'], 'Wake up early to watch the sunrise while practicing mindful breathing.'),
('Intention Setting', 'Set a clear intention for your day', 'mental', 'easy', 5, ARRAY['Improves focus', 'Enhances purpose', 'Increases mindfulness'], 'Before starting your day, set one clear intention for how you want to show up.'),
('Chakra Meditation', 'Focus on energy centers in your body', 'mental', 'medium', 25, ARRAY['Improves energy flow', 'Enhances self-awareness', 'Promotes balance'], 'Meditate on each of the seven chakras, visualizing their colors and energy.'),
('Nature Mandala', 'Create art using natural materials', 'creative', 'medium', 45, ARRAY['Connects with nature', 'Enhances creativity', 'Promotes mindfulness'], 'Collect natural materials and arrange them in a circular, symmetrical pattern.'),
('Silent Hour', 'Spend one hour in complete silence', 'mental', 'hard', 60, ARRAY['Improves inner awareness', 'Reduces mental chatter', 'Enhances peace'], 'Spend one hour without speaking, listening to music, or consuming media.'),

-- Learning and Growth Suggestions
('Speed Reading Practice', 'Improve your reading speed and comprehension', 'productivity', 'medium', 30, ARRAY['Improves reading speed', 'Enhances comprehension', 'Saves time'], 'Practice reading techniques like skimming, scanning, and eliminating subvocalization.'),
('Language Learning', 'Practice a new language for 15 minutes', 'productivity', 'medium', 15, ARRAY['Improves cognitive function', 'Enhances cultural understanding', 'Builds new skills'], 'Use language learning apps or practice with native speakers online.'),
('Memory Palace Building', 'Create a mental space for remembering information', 'mental', 'hard', 30, ARRAY['Improves memory', 'Enhances cognitive function', 'Builds mental skills'], 'Choose a familiar location and place information you want to remember in specific spots.'),
('Skill Micro-Learning', 'Learn one small aspect of a new skill', 'productivity', 'easy', 15, ARRAY['Builds new abilities', 'Improves confidence', 'Enhances growth'], 'Choose one tiny aspect of a skill you want to learn and practice it for 15 minutes.'),
('TED Talk Learning', 'Watch and reflect on an educational video', 'productivity', 'easy', 20, ARRAY['Expands knowledge', 'Improves thinking', 'Provides inspiration'], 'Watch a TED talk on a topic you''re curious about and write down key insights.'),

-- Health and Wellness Suggestions
('Posture Reset', 'Correct and strengthen your posture', 'physical', 'easy', 10, ARRAY['Improves posture', 'Reduces pain', 'Enhances confidence'], 'Do wall angels, chin tucks, and shoulder blade squeezes to reset your posture.'),
('Lymphatic Drainage', 'Gentle movements to support lymph flow', 'physical', 'easy', 15, ARRAY['Boosts immunity', 'Reduces inflammation', 'Improves circulation'], 'Do gentle bouncing, dry brushing, or lymphatic massage movements.'),
('Eye Exercise Routine', 'Exercises to reduce eye strain', 'physical', 'easy', 5, ARRAY['Reduces eye strain', 'Improves focus', 'Prevents vision problems'], 'Do eye circles, focus shifts, and palming exercises to rest your eyes.'),
('Barefoot Walking', 'Walk barefoot on natural surfaces', 'physical', 'easy', 15, ARRAY['Improves balance', 'Connects with earth', 'Strengthens feet'], 'Walk barefoot on grass, sand, or dirt for 15 minutes to ground yourself.'),
('Meal Prep Planning', 'Plan and prepare healthy meals', 'physical', 'medium', 45, ARRAY['Improves nutrition', 'Saves time', 'Reduces stress'], 'Plan your meals for the week and prep ingredients or full meals in advance.'),

-- Relationship and Communication Suggestions
('Active Listening Practice', 'Focus completely on understanding others', 'social', 'medium', 30, ARRAY['Improves relationships', 'Enhances empathy', 'Builds trust'], 'In conversations today, focus entirely on understanding rather than responding.'),
('Appreciation Expression', 'Tell someone specifically what you appreciate about them', 'social', 'easy', 10, ARRAY['Strengthens relationships', 'Improves mood', 'Builds connection'], 'Tell someone exactly what you appreciate about them and how it affects you.'),
('Conflict Resolution Practice', 'Address a small disagreement constructively', 'social', 'hard', 45, ARRAY['Improves relationships', 'Builds communication skills', 'Reduces tension'], 'Use "I" statements and focus on understanding to resolve a minor conflict.'),
('Boundary Setting Exercise', 'Practice saying no kindly but firmly', 'social', 'medium', 15, ARRAY['Improves self-respect', 'Reduces overwhelm', 'Enhances relationships'], 'Practice saying no to requests that don''t align with your priorities or values.'),
('Empathy Building', 'Try to understand someone''s perspective deeply', 'social', 'medium', 20, ARRAY['Improves empathy', 'Enhances relationships', 'Reduces judgment'], 'Choose someone you disagree with and try to genuinely understand their viewpoint.'),

-- Adventure and Fun Suggestions
('Micro-Adventure', 'Take a small adventure in your local area', 'physical', 'medium', 120, ARRAY['Increases excitement', 'Improves mood', 'Enhances creativity'], 'Explore a new neighborhood, park, or local attraction you''ve never visited.'),
('Random Act of Adventure', 'Do something spontaneous and fun', 'emotional', 'medium', 60, ARRAY['Increases spontaneity', 'Improves mood', 'Builds memories'], 'Do something unplanned and fun, like trying a new restaurant or taking a different route home.'),
('Childhood Activity Revival', 'Do something you loved as a child', 'emotional', 'easy', 30, ARRAY['Connects with inner child', 'Improves mood', 'Reduces stress'], 'Engage in an activity you loved as a child, like coloring, playing a game, or building something.'),
('Local Tourism', 'Be a tourist in your own city', 'social', 'medium', 180, ARRAY['Increases appreciation', 'Improves mood', 'Enhances perspective'], 'Visit local attractions, museums, or landmarks as if you''re a tourist.'),
('Skill Swap', 'Teach someone something and learn from them', 'social', 'medium', 60, ARRAY['Builds relationships', 'Enhances learning', 'Improves confidence'], 'Arrange to teach someone a skill you have and learn something from them.'),

-- Environmental and Sustainability Suggestions
('Eco-Friendly Swap', 'Replace one item with a sustainable alternative', 'productivity', 'easy', 15, ARRAY['Helps environment', 'Improves awareness', 'Builds good habits'], 'Replace one disposable item in your routine with a reusable alternative.'),
('Energy Audit', 'Assess and reduce your energy consumption', 'productivity', 'medium', 30, ARRAY['Saves money', 'Helps environment', 'Improves awareness'], 'Check your home for energy waste and make simple improvements.'),
('Local Food Challenge', 'Eat only locally sourced food for one meal', 'physical', 'medium', 60, ARRAY['Supports local economy', 'Improves nutrition', 'Enhances awareness'], 'Prepare a meal using only ingredients sourced from your local area.'),
('Waste Reduction', 'Minimize waste production for one day', 'productivity', 'medium', 1440, ARRAY['Helps environment', 'Improves awareness', 'Builds mindfulness'], 'Go through one day trying to produce as little waste as possible.'),
('Nature Conservation', 'Do something to help local wildlife or environment', 'social', 'medium', 60, ARRAY['Helps environment', 'Improves mood', 'Builds purpose'], 'Plant native flowers, clean up litter, or create a small wildlife habitat.'),

-- Technology and Digital Wellness Suggestions
('Digital Sunset', 'Stop using screens 1 hour before bed', 'mental', 'medium', 60, ARRAY['Improves sleep', 'Reduces eye strain', 'Enhances relaxation'], 'Turn off all screens one hour before your bedtime and do relaxing activities instead.'),
('Phone-Free Meal', 'Eat without any digital distractions', 'mental', 'easy', 30, ARRAY['Improves mindfulness', 'Enhances digestion', 'Increases presence'], 'Eat one meal today without looking at your phone, TV, or any screens.'),
('Social Media Gratitude', 'Use social media only to express gratitude', 'social', 'easy', 15, ARRAY['Improves online experience', 'Spreads positivity', 'Enhances mood'], 'Only post, comment, or share things that express gratitude or appreciation.'),
('Digital Declutter', 'Organize and clean up your digital spaces', 'productivity', 'medium', 45, ARRAY['Improves organization', 'Reduces stress', 'Enhances efficiency'], 'Organize your computer files, delete unnecessary photos, and clean up your digital workspace.'),
('Mindful Technology Use', 'Use technology with complete awareness', 'mental', 'medium', 30, ARRAY['Improves awareness', 'Reduces mindless scrolling', 'Enhances intentionality'], 'Before using any device, pause and set an intention for what you want to accomplish.');