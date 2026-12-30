import { RecipeEditorPage } from '@/app/_components/recipe-editor-page'
import { getRecipeEditorCatalogs } from '@/app/_lib/recipe-editor-catalogs'

export default function NewRecipe() {
  return <RecipeEditorPage catalogs={getRecipeEditorCatalogs()} />
}
