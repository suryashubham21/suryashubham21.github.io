// What gets loaded, in order. Each file default-exports async build(W). A file that is missing or fails is skipped, the world still opens.
// phase 'near' is built before the first frame, 'far' streams in just after the campus opens.
export const MODULES=[
  ['env/sky','Sky and sunlight'],['env/ground','Terrain, roads and lake'],
  ['buildings/maingate','Main gate'],['buildings/mainbuilding','Main Building'],['buildings/frontgarden','Front garden and flag'],['buildings/incubation','Incubation Centre'],
  ['buildings/bioinformatics','Bioinformatics'],['buildings/canteen','Canteen and Nescafe'],['buildings/lrc','Learning Resource Center'],['buildings/teachingblock','New Teaching Block'],
  ['buildings/departments','Department blocks'],['buildings/workshops','Workshops'],['buildings/lecturehalls','Lecture Hall Complex'],['buildings/academicmisc','More academic buildings'],
  ['buildings/hostels_old','Hostels 1 to 4'],['buildings/hostels_east','Hostels 5, 6 and NRI'],['buildings/hostels_new','Hostels 8 and 10'],['buildings/hostels_court','Hostels 9 and 11'],['buildings/hostels_girls','Hostels 7 and 12'],
  ['buildings/sports','Sports complex and grounds'],['buildings/housing','Staff housing'],['buildings/landmarks','Guest house, temple and shops'],['buildings/generic','Remaining buildings'],
  ['env/compounds','Walls, gates and fences'],['env/frontroad','The busy road outside'],['env/spots','Yards, walkway and steps'],['env/city','Bhopal around the campus'],['env/street','Street furniture'],['env/flora','Trees and gardens'],
  ['life/people','People'],['life/crowd','Campus crowd'],['life/vehicles','Cycles and shuttle'],['life/games','Sports and games'],['life/food','Mess, canteen and chai'],['life/campuslife','Library, studio, stage and more'],['life/fest','The fest: stage, lights and crowd'],['life/fun','College fun: festivals, viva, birthdays'],['life/convo','Convocation day'],['life/teach','Classes with chalk'],['life/studio','Your drawing board'],['life/myroom','Your hostel room'],['life/animals','Birds and dogs'],
  ['ui/ui','Interface'],['life/talk','Conversations'],['life/moto','Bikes and scooters'],['life/cab','Autos and cabs'],['ui/audio','Sound'],['ui/radio','Campus Radio'],['ui/map','Campus map'],['ui/places','Places and stories'],['ui/photo','Photo mode'],['ui/avatar','Your avatar'],['ui/postcard','Postcards'],['ui/friends','Walking with friends'],['ui/phone','Your phone'],['ui/u_speed','Smooth walking'],
];
