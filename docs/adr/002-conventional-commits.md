# ADR-002: Implement Conventional Commits and Branches

## Status

**Accepted**

# Context

Today's Carolinian currently does not have a standardized commit message format or branching strategy, especially for a large monorepo. This has led to a number of issues, including:

- Difficulty in understanding the purpose and scope of changes made in commits.
- Challenges in automating release notes and versioning based on commit history.
- Increased overhead in managing branches and coordinating changes across multiple teams.

# Decision

We will implement a standardized commit message format and branching strategy for Today's Carolinian. This means that all commits will follow the Conventional Commits specification, and we will adopt a branching strategy that supports our development workflow. This approach will provide the following benefits:

- Improved clarity and understanding of commit messages, making it easier to review changes and understand the history of the codebase.
- Enhanced automation for generating release notes and versioning based on commit history.
- Streamlined branch management and coordination of changes across multiple teams, reducing the risk of conflicts and improving collaboration.

# Consequences

## Advantages

- Improved clarity and understanding of commit messages.
- Enhanced automation for generating release notes and versioning based on commit history.
- Streamlined branch management and coordination of changes across multiple teams.

## Disadvantages

- Initial learning curve for team members to adopt the new commit message format and branching strategy.
- Potential for resistance to change from team members who are accustomed to the previous commit and branching practices.
- Increased overhead in enforcing the new commit message format and branching strategy, especially during the initial adoption phase.
