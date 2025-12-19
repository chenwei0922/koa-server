import add from "./add.js"
import delete_file from "./delete_file.js"
import list_file from "./list_file.js"
import organize_by_date from "./organize_by_date.js"
import organize_by_type from "./organize_by_type.js"
import read_file from "./read_file.js"
import summarize_file from "./summarize_file.js"
import write_file from "./write_file.js"


export default [
  add,
  list_file,
  read_file,
  write_file,
  delete_file,
  summarize_file,
  organize_by_date,
  organize_by_type
]
