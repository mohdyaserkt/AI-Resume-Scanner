export const JOB_ROLES = {
  'frontend-developer': {
    name: 'Frontend Developer',
    skills: [
      'React', 'JavaScript', 'TypeScript', 'HTML5', 'CSS3', 
      'Redux', 'Next.js', 'Tailwind CSS', 'Git', 'REST APIs',
      'Vue.js', 'Angular', 'SASS', 'Webpack', 'Jest'
    ],
    description: 'Builds user-facing web applications'
  },
  'backend-developer': {
    name: 'Backend Developer',
    skills: [
      'Node.js', 'Express', 'Python', 'Java', 'PostgreSQL', 
      'MongoDB', 'Redis', 'Docker', 'AWS', 'REST APIs',
      'GraphQL', 'MySQL', 'Spring Boot', 'Django', 'FastAPI'
    ],
    description: 'Develops server-side logic and APIs'
  },
  'fullstack-developer': {
    name: 'Full Stack Developer',
    skills: [
      'React', 'Node.js', 'Express', 'MongoDB', 'TypeScript', 
      'Git', 'Docker', 'AWS', 'REST APIs', 'HTML/CSS',
      'Next.js', 'PostgreSQL', 'Redux', 'GraphQL', 'CI/CD'
    ],
    description: 'Handles both frontend and backend development'
  },
  'data-scientist': {
    name: 'Data Scientist',
    skills: [
      'Python', 'R', 'SQL', 'Machine Learning', 'Pandas', 
      'NumPy', 'TensorFlow', 'PyTorch', 'Data Visualization', 'Statistics',
      'Scikit-learn', 'Jupyter', 'Tableau', 'Spark', 'Deep Learning'
    ],
    description: 'Analyzes and interprets complex data'
  },
  'devops-engineer': {
    name: 'DevOps Engineer',
    skills: [
      'Docker', 'Kubernetes', 'AWS', 'CI/CD', 'Linux', 
      'Terraform', 'Jenkins', 'Git', 'Monitoring', 'Shell Scripting',
      'Ansible', 'Prometheus', 'Grafana', 'Azure', 'GCP'
    ],
    description: 'Manages infrastructure and deployment pipelines'
  }
};
export const SKILL_CATEGORIES = {
  languages: ['JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'Ruby', 'Go', 'Rust', 'Swift', 'Kotlin'],
  frameworks: ['React', 'Vue.js', 'Angular', 'Node.js', 'Express', 'Next.js', 'Django', 'Spring Boot', 'Flask', 'FastAPI'],
  databases: ['MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'Elasticsearch', 'Cassandra'],
  tools: ['Git', 'Docker', 'Kubernetes', 'AWS', 'Azure', 'GCP', 'Jenkins', 'Terraform', 'Ansible'],
  methodologies: ['Agile', 'Scrum', 'Kanban', 'TDD', 'CI/CD', 'Microservices']
};

export const MAX_FILE_SIZE = 5 * 1024 * 1024;  
export const ALLOWED_FILE_TYPES = ['application/pdf'];