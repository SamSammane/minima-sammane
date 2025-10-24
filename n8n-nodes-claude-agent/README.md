# n8n-nodes-claude-agent

This is an n8n community node that provides full integration with the Claude Agent SDK from Anthropic. It allows you to leverage Claude's advanced AI capabilities including extended thinking, memory management, tools, skills, MCP servers, and sub-agents directly within your n8n workflows.

## Features

### Core Capabilities

- **Multiple Model Support**: Choose from Claude 4 Opus, Claude 4 Sonnet, Claude Sonnet 4.5, and previous generation models
- **Extended Thinking**: Enable Claude's reasoning mode for complex problem-solving tasks
- **Memory Management**: Configure context windows, persistent memory, and memory keys
- **Advanced Sampling**: Control temperature, top-p, top-k, and stop sequences

### Tools Integration

Select from various built-in tools:

- **File Operations**: Read and write files
- **Bash Execution**: Run bash commands
- **Web Search**: Search the web for information
- **Web Fetch**: Retrieve content from URLs
- **Code Search**: Use grep and glob patterns to search code
- **Custom Tools**: Define your own tools with JSON schemas

### Skills System

Enable specialized skills for your agent:

- Code Analysis
- Bug Fixing
- Code Generation
- Refactoring
- Testing
- Documentation
- Data Processing
- API Integration

### MCP (Model Context Protocol) Servers

Connect your agent to MCP servers for extended functionality:

- Configure multiple MCP servers
- Set commands, arguments, and environment variables
- Integrate with services like Slack, GitHub, Google Drive, and more

### Sub-Agents

Create specialized sub-agents for complex workflows:

- Define multiple sub-agents with specific roles
- Assign different models to each sub-agent
- Configure tool access per sub-agent
- Coordinate multi-agent tasks

## Installation

### Community Nodes (Recommended)

1. Go to **Settings > Community Nodes** in your n8n instance
2. Select **Install**
3. Enter `n8n-nodes-claude-agent` in the **Enter npm package name** field
4. Click **Install**

### Manual Installation

```bash
# Navigate to your n8n installation
cd ~/.n8n/nodes

# Install the package
npm install n8n-nodes-claude-agent
```

## Configuration

### Credentials

You'll need to set up Claude Agent SDK API credentials:

1. Go to [Anthropic Console](https://console.anthropic.com/)
2. Generate an API key
3. In n8n, create new credentials of type "Claude Agent SDK API"
4. Enter your API key

### Basic Usage

1. Add the "Claude Agent SDK" node to your workflow
2. Connect your credentials
3. Select your desired model
4. Enter your prompt
5. Configure tools, skills, and other options as needed
6. Execute your workflow

## Configuration Options

### Model Selection

Choose from the latest Claude models:

- **Claude 4 Opus**: Most capable, best for complex tasks
- **Claude 4 Sonnet**: Balanced performance and speed
- **Claude Sonnet 4.5**: Latest with enhanced reasoning
- **Claude 3.5 Sonnet**: Previous generation Sonnet
- **Claude 3 Opus**: Previous generation Opus
- **Claude 3 Haiku**: Fast and cost-effective

### Prompt Configuration

- **Prompt**: Main task or instruction for the agent
- **System Prompt**: Optional system-level instructions
- **Max Tokens**: Maximum tokens to generate (default: 4096)
- **Temperature**: Sampling temperature 0-1 (default: 1.0)

### Memory Settings

- **Enable Memory**: Turn memory on/off
- **Context Window Size**: Maximum context in tokens (default: 200000)
- **Persistent Memory**: Save memory across executions
- **Memory Key**: Identifier for persistent memory storage

### Tools

Select which tools the agent can use:

- File Operations (read/write files)
- Bash Execution
- Web Search
- Web Fetch
- Code Search (grep/glob)
- Custom Tools (define your own)

### Skills

Enable specialized capabilities:

- Code Analysis
- Bug Fixing
- Code Generation
- Refactoring
- Testing
- Documentation
- Data Processing
- API Integration

### MCP Servers

Configure Model Context Protocol servers:

- **Server Name**: Identifier for the MCP server
- **Command**: Command to start the server
- **Arguments**: Command-line arguments
- **Environment Variables**: JSON object of env vars

### Sub-Agents

Create specialized agents:

- **Agent Name**: Identifier for the sub-agent
- **Role**: Purpose or specialization
- **Model**: Which Claude model to use (or inherit from parent)
- **Tools**: Comma-separated list of available tools

### Additional Options

- **Top P**: Nucleus sampling parameter
- **Top K**: Top-k sampling parameter
- **Stop Sequences**: Sequences that stop generation
- **Stream Response**: Enable streaming mode
- **Include Usage Stats**: Add token usage to output

## Output

The node returns a JSON object with:

```json
{
  "content": "The agent's response text",
  "thinking": "Extended thinking content (if enabled)",
  "model": "Model used for generation",
  "role": "assistant",
  "stopReason": "end_turn",
  "usage": {
    "input_tokens": 123,
    "output_tokens": 456
  },
  "metadata": {
    "skills": ["code_analysis"],
    "mcpServers": [...],
    "subAgents": [...],
    "memorySettings": {...},
    "toolsEnabled": ["file_operations"]
  }
}
```

## Examples

### Example 1: Simple Code Analysis

```
Model: Claude Sonnet 4.5
Prompt: "Analyze this Python function and suggest improvements: def calc(x,y): return x+y"
Tools: Code Search
Skills: Code Analysis, Refactoring
```

### Example 2: Complex Task with Sub-Agents

```
Model: Claude 4 Opus
Prompt: "Build a REST API for a todo application"
Tools: File Operations, Bash Execution, Code Search
Skills: Code Generation, Testing, Documentation
Sub-Agents:
  - Name: "Backend Developer"
    Role: "Create API endpoints and database models"
    Tools: file_operations, code_search
  - Name: "Test Engineer"
    Role: "Write comprehensive tests"
    Tools: file_operations, bash_execution
```

### Example 3: Web Research with Memory

```
Model: Claude 4 Sonnet
Prompt: "Research the latest trends in AI and summarize key findings"
Tools: Web Search, Web Fetch
Memory: Enabled with persistent storage
Enable Extended Thinking: Yes
```

## Advanced Usage

### Custom Tools

Define custom tools using JSON:

```json
[
  {
    "name": "database_query",
    "description": "Execute a database query",
    "input_schema": {
      "type": "object",
      "properties": {
        "query": {
          "type": "string",
          "description": "SQL query to execute"
        },
        "database": {
          "type": "string",
          "description": "Database name"
        }
      },
      "required": ["query"]
    }
  }
]
```

### MCP Server Configuration

Example MCP server setup:

```
Server Name: github
Command: npx
Arguments: -y @modelcontextprotocol/server-github
Environment Variables:
{
  "GITHUB_TOKEN": "your_github_token"
}
```

## Troubleshooting

### Common Issues

**API Key Invalid**
- Verify your API key is correct in the credentials
- Ensure you have sufficient API credits

**Tool Execution Errors**
- Check that required tools are properly configured
- Verify file paths and permissions for file operations

**Memory Persistence Not Working**
- Ensure persistent memory is enabled
- Use unique memory keys for different contexts

**MCP Server Connection Failed**
- Verify the command and arguments are correct
- Check environment variables are properly set
- Ensure the MCP server package is installed

## Resources

- [Anthropic Documentation](https://docs.anthropic.com/)
- [Claude Agent SDK Guide](https://docs.claude.com/en/api/agent-sdk/overview)
- [n8n Documentation](https://docs.n8n.io/)
- [Model Context Protocol](https://modelcontextprotocol.io/)

## Development

### Building from Source

```bash
# Clone the repository
git clone https://github.com/n8n-io/n8n-nodes-claude-agent.git

# Install dependencies
npm install

# Build the node
npm run build

# Link for local development
npm link
```

### Running Tests

```bash
npm test
```

### Linting

```bash
npm run lint
npm run lintfix
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

[MIT](LICENSE)

## Support

For issues and questions:
- [GitHub Issues](https://github.com/n8n-io/n8n-nodes-claude-agent/issues)
- [n8n Community Forum](https://community.n8n.io/)

## Changelog

### Version 1.0.0

- Initial release
- Full Claude Agent SDK integration
- Support for all Claude 4 and Claude 3 models
- Extended thinking mode
- Memory management
- Tools integration (file operations, bash, web search, web fetch, code search)
- Skills system
- MCP server support
- Sub-agents configuration
- Comprehensive output including reasoning and usage stats
