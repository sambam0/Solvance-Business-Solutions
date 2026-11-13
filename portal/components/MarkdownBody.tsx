import ReactMarkdown from 'react-markdown'

export default function MarkdownBody({ content }: { content: string }) {
  return (
    <div className="markdown ink-2">
      <ReactMarkdown
        components={{
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noopener noreferrer">
              {children}
            </a>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}
