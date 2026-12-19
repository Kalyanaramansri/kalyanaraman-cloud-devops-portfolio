# Kalyanaraman S — Cloud & DevOps Portfolio

A single-page portfolio presented as a "living cloud infrastructure" command center. It showcases AWS projects, infrastructure as code, CI/CD pipelines and hands-on DevOps work.

Built with plain HTML, CSS and JavaScript. There is no build step, so it can be hosted on any static host.

## Highlights

- AWS cloud and infrastructure
- Docker and containerization
- Jenkins and CI/CD
- Terraform and infrastructure as code
- Linux and networking
- Git and GitHub

## Featured projects

| Project | Repository |
| --- | --- |
| Jenkins GitHub Webhook CI/CD | [jenkins-github-webhook-cicd](https://github.com/Kalyanaramansri/jenkins-github-webhook-cicd) |
| AWS ECS Fargate Production CI/CD | [aws-ecs-production-cicd](https://github.com/Kalyanaramansri/aws-ecs-production-cicd) |
| AWS Infrastructure Provisioning — Terraform | [terraform-tier1-aws-project](https://github.com/Kalyanaramansri/terraform-tier1-aws-project) |
| AWS Employee Management Portal | [aws-employee-management-portal](https://github.com/Kalyanaramansri/aws-employee-management-portal) |
| AWS Portfolio Project | [aws-portfolio-proj](https://github.com/Kalyanaramansri/aws-portfolio-proj) |
| Product Comparison | [Product-Comparison](https://github.com/Kalyanaramansri/Product-Comparison) |
| Web Technology Portfolio | [Portfolio-WebTech-Stack-](https://github.com/Kalyanaramansri/Portfolio-WebTech-Stack-) |

## Technologies

AWS • Docker • Jenkins • Terraform • Linux • Git • GitHub • Python • PHP

## Project structure

```
.
├── index.html                    # Page markup
├── css/
│   └── styles.css                # Design tokens and all styles
├── js/
│   └── main.js                   # Animations, interactions and diagrams
├── assets/
│   └── profile.webp              # Profile photo (400x400)
└── resume/
    └── kalyanaraman_s_resume.pdf # Linked from the "View / Download Resume" buttons
```

External libraries are loaded from CDNs with pinned versions: GSAP 3.12.5, Lenis 1.1.13 and Lucide 0.577.0 (the last release that includes the GitHub and LinkedIn brand icons).

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Deploy

The site is deployed on [Vercel](https://vercel.com), which rebuilds it automatically on every push to `master`. Since there is no build step, it can also be hosted on any static host (GitHub Pages, Netlify, S3 + CloudFront).

## Contact

- GitHub: https://github.com/Kalyanaramansri
- LinkedIn: https://www.linkedin.com/in/kalyanaraman-s-cloud
- Email: kalyanaramansanthanraj@gmail.com

## License

This project is for personal portfolio and demonstration purposes.
