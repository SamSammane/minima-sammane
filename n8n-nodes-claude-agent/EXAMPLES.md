# Claude Agent SDK Node - Usage Examples

This document provides detailed examples of how to use the Claude Agent SDK node in various scenarios.

## Table of Contents

1. [Basic Usage](#basic-usage)
2. [Code Analysis and Refactoring](#code-analysis-and-refactoring)
3. [Web Research and Content Generation](#web-research-and-content-generation)
4. [Multi-Agent Workflows](#multi-agent-workflows)
5. [MCP Server Integration](#mcp-server-integration)
6. [Custom Tools](#custom-tools)
7. [Memory-Enabled Conversations](#memory-enabled-conversations)
8. [Extended Thinking for Complex Problems](#extended-thinking-for-complex-problems)

---

## Basic Usage

### Simple Question Answering

**Configuration:**
```
Model: Claude 3.5 Sonnet
Prompt: "Explain the concept of recursion in programming with a simple example"
Max Tokens: 1000
Temperature: 0.7
```

**Expected Output:**
The agent will provide a clear explanation of recursion with code examples.

---

## Code Analysis and Refactoring

### Analyzing and Improving Code Quality

**Configuration:**
```
Model: Claude Sonnet 4.5
Prompt: "Analyze this code and suggest improvements:

function calculateTotal(items) {
  var total = 0;
  for (var i = 0; i < items.length; i++) {
    total = total + items[i].price * items[i].quantity;
  }
  return total;
}

Consider: modern JavaScript syntax, type safety, edge cases, and performance."

Tools: Code Search
Skills: Code Analysis, Refactoring
Enable Extended Thinking: Yes
Max Tokens: 2000
```

**Workflow Integration:**
1. Set Variables node - Define the code to analyze
2. Claude Agent SDK node - Perform analysis
3. IF node - Check if improvements suggested
4. Write to File node - Save refactored code

---

## Web Research and Content Generation

### Research and Summarize Latest Tech Trends

**Configuration:**
```
Model: Claude 4 Sonnet
Prompt: "Research the latest developments in quantum computing in 2025.
Provide a comprehensive summary with key breakthroughs, companies involved,
and potential applications."

Tools: Web Search, Web Fetch
Skills: Data Processing
Enable Extended Thinking: Yes
Max Tokens: 4096
Temperature: 0.8

Memory Settings:
  - Enable Memory: Yes
  - Context Window: 200000
  - Persistent Memory: Yes
  - Memory Key: quantum_research_2025
```

**Workflow Integration:**
1. Schedule Trigger node - Run weekly
2. Claude Agent SDK node - Research and summarize
3. Markdown node - Format output
4. Email node - Send summary to team

---

## Multi-Agent Workflows

### Building a Full-Stack Application with Sub-Agents

**Configuration:**
```
Model: Claude 4 Opus
Prompt: "Create a complete todo list application with:
- React frontend with TypeScript
- Node.js Express backend
- PostgreSQL database
- API documentation
- Unit and integration tests"

Tools: File Operations, Bash Execution, Code Search
Skills: Code Generation, Testing, Documentation, API Integration
Enable Extended Thinking: Yes
Max Tokens: 8192

Sub-Agents:
  1. Frontend Developer:
     - Name: frontend-dev
     - Role: Create React components and TypeScript interfaces
     - Model: Claude 4 Sonnet
     - Tools: file_operations, code_search

  2. Backend Developer:
     - Name: backend-dev
     - Role: Build Express API and database models
     - Model: Claude 4 Sonnet
     - Tools: file_operations, code_search, bash_execution

  3. QA Engineer:
     - Name: qa-engineer
     - Role: Write comprehensive tests
     - Model: Claude 3.5 Sonnet
     - Tools: file_operations, bash_execution

  4. Technical Writer:
     - Name: tech-writer
     - Role: Create API documentation and README
     - Model: Claude 3 Haiku
     - Tools: file_operations

Memory Settings:
  - Enable Memory: Yes
  - Persistent Memory: Yes
  - Memory Key: fullstack_project_state
```

**Workflow Integration:**
1. Webhook Trigger node - Receive project requirements
2. Claude Agent SDK node - Generate application
3. Git node - Commit changes
4. GitHub node - Create pull request
5. Slack node - Notify team

---

## MCP Server Integration

### GitHub Integration with MCP

**Configuration:**
```
Model: Claude 4 Sonnet
Prompt: "Review the last 5 pull requests in the repository 'myorg/myrepo'.
For each PR, analyze the code changes and provide:
1. Summary of changes
2. Potential issues or bugs
3. Code quality assessment
4. Suggestions for improvements"

Tools: Custom Tools
Skills: Code Analysis
Enable Extended Thinking: Yes

MCP Servers:
  - Server Name: github
    Command: npx
    Arguments: -y @modelcontextprotocol/server-github
    Environment Variables:
    {
      "GITHUB_TOKEN": "{{$env.GITHUB_TOKEN}}"
    }
```

**Workflow Integration:**
1. Cron Trigger node - Run daily
2. Claude Agent SDK node - Analyze PRs via MCP
3. Notion node - Create review notes
4. Slack node - Post summary to channel

### Slack Integration with MCP

**Configuration:**
```
Model: Claude 3.5 Sonnet
Prompt: "Monitor the #engineering channel for questions about our API.
When you find a question, provide a helpful answer based on our documentation
and post it as a thread reply."

MCP Servers:
  - Server Name: slack
    Command: npx
    Arguments: -y @modelcontextprotocol/server-slack
    Environment Variables:
    {
      "SLACK_BOT_TOKEN": "{{$env.SLACK_BOT_TOKEN}}",
      "SLACK_TEAM_ID": "{{$env.SLACK_TEAM_ID}}"
    }
```

---

## Custom Tools

### Database Query Tool

**Configuration:**
```
Model: Claude 4 Sonnet
Prompt: "Analyze the user activity in our database for the last 30 days.
Identify trends, unusual patterns, and provide recommendations."

Tools: Custom Tools
Skills: Data Processing

Custom Tools Definition:
[
  {
    "name": "execute_sql_query",
    "description": "Execute a SQL query against the PostgreSQL database",
    "input_schema": {
      "type": "object",
      "properties": {
        "query": {
          "type": "string",
          "description": "SQL query to execute"
        },
        "parameters": {
          "type": "array",
          "description": "Query parameters for prepared statements",
          "items": {
            "type": "string"
          }
        }
      },
      "required": ["query"]
    }
  },
  {
    "name": "get_table_schema",
    "description": "Get the schema definition for a database table",
    "input_schema": {
      "type": "object",
      "properties": {
        "table_name": {
          "type": "string",
          "description": "Name of the table"
        }
      },
      "required": ["table_name"]
    }
  }
]
```

**Workflow Integration:**
1. Schedule Trigger node - Run weekly
2. Claude Agent SDK node - Analyze data
3. Postgres node - Execute queries (tool handler)
4. Google Sheets node - Update dashboard
5. Email node - Send report

### API Integration Tool

**Configuration:**
```
Custom Tools Definition:
[
  {
    "name": "call_rest_api",
    "description": "Make a REST API call to external services",
    "input_schema": {
      "type": "object",
      "properties": {
        "method": {
          "type": "string",
          "enum": ["GET", "POST", "PUT", "DELETE"],
          "description": "HTTP method"
        },
        "url": {
          "type": "string",
          "description": "API endpoint URL"
        },
        "headers": {
          "type": "object",
          "description": "HTTP headers"
        },
        "body": {
          "type": "object",
          "description": "Request body for POST/PUT"
        }
      },
      "required": ["method", "url"]
    }
  }
]
```

---

## Memory-Enabled Conversations

### Building Context Across Multiple Interactions

**Configuration for First Call:**
```
Model: Claude 4 Sonnet
Prompt: "I'm starting a new software project. It will be a task management
application. Let's discuss the architecture."

Memory Settings:
  - Enable Memory: Yes
  - Context Window: 200000
  - Persistent Memory: Yes
  - Memory Key: project_planning_session
```

**Configuration for Follow-up Call:**
```
Model: Claude 4 Sonnet
Prompt: "Based on our previous discussion, let's now plan the database schema."

Memory Settings:
  - Enable Memory: Yes
  - Persistent Memory: Yes
  - Memory Key: project_planning_session
```

The agent will remember the context from the first call.

**Workflow Integration:**
1. Webhook Trigger node - Receive user message
2. Claude Agent SDK node - Process with memory
3. Store response
4. Return to user

---

## Extended Thinking for Complex Problems

### Solving Algorithmic Challenges

**Configuration:**
```
Model: Claude Sonnet 4.5
Prompt: "Solve this algorithmic problem:

Given an array of integers and a target sum, find all unique combinations
of numbers that sum to the target. Each number can be used unlimited times.
The solution should be efficient for large inputs.

Example: [2,3,5], target=8
Output: [[2,2,2,2], [2,3,3], [3,5]]

Provide:
1. Your thought process
2. Multiple approaches
3. Time/space complexity analysis
4. Optimized implementation in Python
5. Test cases"

Enable Extended Thinking: Yes
Max Tokens: 8192
Temperature: 0.7

Skills: Code Generation, Code Analysis
```

**Expected Output:**
The response will include a `thinking` field showing the agent's reasoning process,
followed by the `content` with the final solution.

### Mathematical Problem Solving

**Configuration:**
```
Model: Claude 4 Opus
Prompt: "Prove the Pythagorean theorem using multiple methods.
Explain each proof step-by-step with visual descriptions."

Enable Extended Thinking: Yes
Max Tokens: 6000
Temperature: 0.5

Skills: Documentation
```

---

## Advanced Workflow Examples

### Automated Code Review Pipeline

```
Workflow Steps:
1. GitHub Trigger - On PR created
2. Set Variables - Extract PR details
3. Claude Agent SDK - Review code
   - Model: Claude 4 Sonnet
   - Tools: Code Search
   - Skills: Code Analysis, Bug Fixing
   - Enable Extended Thinking: Yes
4. IF - Check for critical issues
5. GitHub - Post review comments
6. Slack - Notify team if issues found
```

### Intelligent Customer Support

```
Workflow Steps:
1. Webhook - Receive support ticket
2. Claude Agent SDK - Analyze issue
   - Model: Claude 3.5 Sonnet
   - Tools: Web Search, Custom Tools
   - MCP: Slack, GitHub
   - Memory: Enabled (per-customer)
3. Switch - Route based on complexity
   - Simple: Auto-respond
   - Complex: Create ticket for human
4. Email/Slack - Send response
```

### Data Pipeline with Analysis

```
Workflow Steps:
1. Schedule Trigger - Daily at 2 AM
2. HTTP Request - Fetch data
3. Claude Agent SDK - Analyze data
   - Model: Claude 4 Sonnet
   - Skills: Data Processing
   - Tools: Custom Tools (database)
   - Enable Extended Thinking: Yes
4. Code - Transform data
5. Postgres - Store results
6. Claude Agent SDK - Generate insights
7. Google Sheets - Update dashboard
8. Email - Send report
```

---

## Tips and Best Practices

### Model Selection
- **Claude 4 Opus**: Complex reasoning, creative tasks
- **Claude 4/Sonnet 4.5**: Balanced performance, most use cases
- **Claude 3 Haiku**: Simple tasks, cost-sensitive operations

### Token Management
- Use appropriate max_tokens for your use case
- Enable memory only when needed
- Consider streaming for long responses

### Tool Configuration
- Only enable tools that are necessary
- Use custom tools for domain-specific operations
- Implement proper error handling for tool calls

### Sub-Agents
- Assign clear, specific roles
- Use different models based on task complexity
- Limit tool access to what each agent needs

### Memory
- Use unique memory keys for different contexts
- Set appropriate context window sizes
- Clean up persistent memory when no longer needed

### Extended Thinking
- Enable for complex reasoning tasks
- Allocate sufficient thinking budget (tokens)
- Review thinking output for debugging

---

## Troubleshooting Examples

### Handling Tool Execution Errors

```javascript
// In a Function node after Claude Agent SDK:
if ($json.error) {
  return {
    status: 'error',
    message: $json.error,
    retry: true
  };
}

return {
  status: 'success',
  data: $json.content,
  thinking: $json.thinking,
  usage: $json.usage
};
```

### Retry Logic for API Failures

```
Workflow:
1. Claude Agent SDK
2. IF - Check for errors
3. Wait - 5 seconds
4. Loop back to Claude Agent SDK (max 3 retries)
5. Send to error handler if all retries fail
```

---

For more examples and community contributions, visit:
- [n8n Community Forum](https://community.n8n.io/)
- [GitHub Discussions](https://github.com/n8n-io/n8n-nodes-claude-agent/discussions)
