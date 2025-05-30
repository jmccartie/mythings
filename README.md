# Things Todo

A beautiful, minimalist todo application inspired by Cultured Code's "Things" app. Built with Ruby on Rails and PostgreSQL, designed for simplicity and elegance.

## Features

### Smart Lists (Things-style organization)
- **Today**: Tasks scheduled for today
- **Upcoming**: Tasks scheduled for the next month  
- **Anytime**: Tasks without specific dates
- **Someday**: Tasks for the distant future

### Organization
- **Areas**: High-level categories (Work, Personal, etc.)
- **Projects**: Collections of related tasks within areas
- **Tasks**: Individual todo items with notes, due dates, and scheduling

### Clean Interface
- Minimalist design inspired by Things
- Beautiful typography using Inter font
- Intuitive task completion with circular checkboxes
- Responsive design for desktop and mobile

## Screenshots

The app features a clean, two-panel layout:
- Left sidebar with smart lists and areas
- Main content area showing tasks with completion states
- Empty states with helpful messaging
- Subtle animations and hover effects

## Setup

### Prerequisites
- Ruby 3.1+
- PostgreSQL
- Node.js (for asset compilation)

### Local Development

1. Clone the repository:
```bash
git clone <your-repo-url>
cd things-todo
```

2. Install dependencies:
```bash
bundle install
```

3. Setup the database:
```bash
rails db:create
rails db:migrate
rails db:seed
```

4. Start the server:
```bash
rails server
```

5. Visit `http://localhost:3000`

### Sample Data

The seed file creates sample areas, projects, and tasks to demonstrate the functionality:
- Work and Personal areas
- Website Redesign and Summer Vacation projects
- Various tasks across different smart lists

## Deployment to Heroku

### Prerequisites
- Heroku CLI installed
- Heroku account

### Deploy Steps

1. Create a new Heroku app:
```bash
heroku create your-app-name
```

2. Add PostgreSQL addon:
```bash
heroku addons:create heroku-postgresql:mini
```

3. Set environment variables (if needed):
```bash
heroku config:set RAILS_MASTER_KEY=<your-master-key>
```

4. Deploy:
```bash
git add .
git commit -m "Initial commit"
git push heroku main
```

5. Run migrations and seed data:
```bash
heroku run rails db:migrate
heroku run rails db:seed
```

6. Open your app:
```bash
heroku open
```

## Usage

### Creating Tasks
- Tasks can be created in any area or project
- Set due dates for deadlines
- Set "when" dates for scheduling
- Add notes for additional context

### Smart List Logic
- **Today**: Tasks with `when_date` = today
- **Upcoming**: Tasks with `when_date` between tomorrow and 1 month from now
- **Anytime**: Tasks with no `when_date` or `due_date`
- **Someday**: Tasks with dates more than 1 month in the future

### Task Completion
- Click the circular checkbox to complete/uncomplete tasks
- Completed tasks show with strikethrough text
- Recently completed tasks appear in the Completed list

## Technical Details

### Models
- **Area**: High-level categories with color coding
- **Project**: Collections of tasks within areas
- **Task**: Individual todo items with scheduling and completion

### Key Features
- PostgreSQL for reliable data storage
- Responsive CSS Grid layout
- Turbo for SPA-like navigation
- Stimulus for interactive elements
- Clean, semantic HTML structure

### Database Schema
```ruby
# Areas
- name (string)
- color (string) 
- position (integer)

# Projects  
- name (string)
- notes (text)
- area_id (references)
- position (integer)
- completed_at (datetime)

# Tasks
- title (string)
- notes (text)
- due_date (date)
- when_date (date)
- completed_at (datetime)
- position (integer)
- area_id (references, optional)
- project_id (references, optional)
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is open source and available under the MIT License.

## Inspiration

This app is inspired by the beautiful design and thoughtful UX of Cultured Code's "Things" application. While this is a simplified version, it captures the essence of what makes Things so delightful to use:

- Clean, uncluttered interface
- Thoughtful organization with smart lists
- Beautiful typography and spacing
- Focus on the essential features
- Delightful interactions and animations

## Future Enhancements

Potential features to add:
- Drag and drop task reordering
- Task search and filtering
- Keyboard shortcuts
- Dark mode
- Mobile app (React Native/Flutter)
- Team collaboration features
- Task templates
- Time tracking
- Calendar integration
