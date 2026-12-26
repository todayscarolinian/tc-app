# ADR-001: Adopt Monorepo Architecture

## Status

**Accepted**

# Context

Today's Carolinian currently has a single repository for each of its applications. This has led to a number of issues, including:

- Difficulty in managing dependencies across multiple repositories.
- Challenges in coordinating changes that span multiple applications.
- Increased overhead in maintaining multiple CI/CD pipelines.
- Lack of visibility into the overall architecture and dependencies of the system.
- Difficulty in sharing code and resources between applications.

# Decision

We will adopt a monorepo architecture for Today's Carolinian. This means that all applications, libraries, and shared resources will be stored in a single repository. This approach will provide the following benefits:

- Simplified dependency management, as all dependencies will be managed in a single place.
- Easier coordination of changes that span multiple applications, as all code will be in a single repository.
- Improved visibility into the overall architecture and dependencies of the system.
- Reduced overhead in maintaining CI/CD pipelines, as we can have a single pipeline for the entire repository.

# Consequences

## Advantages

- Simplified dependency management.
- Easier coordination of changes that span multiple applications.
- Improved visibility into the overall architecture and dependencies of the system.
- Reduced overhead in maintaining CI/CD pipelines.

## Disadvantages

- Potential for increased build times, as the entire repository may need to be built for changes in any application.
- Increased complexity in managing and maintaining a single large repository.
- Potential for increased merge conflicts, as multiple teams may be working on the same repository.
