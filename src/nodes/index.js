import TopicNode from './TopicNode'
import ContextNode from './ContextNode'
import IdeaNode from './IdeaNode'
import IdeaEngineNode from './IdeaEngineNode'
import PromptGenNode from './PromptGenNode'
import PromptNode from './PromptNode'

export const nodeTypes = {
  topic: TopicNode,
  context: ContextNode,
  idea: IdeaNode,
  ideaEngine: IdeaEngineNode,
  promptGen: PromptGenNode,
  prompt: PromptNode,
}
