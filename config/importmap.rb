# Pin npm packages by running ./bin/importmap

pin "application"
pin_all_from "app/javascript/components", under: "components"
pin_all_from "app/javascript/contexts", under: "contexts"
pin_all_from "app/javascript/services", under: "services"
pin "react" # @19.1.0
pin "react-dom" # @19.1.0
pin "react-dom/client", to: "react-dom--client.js" # @19.1.0
pin "scheduler" # @0.26.0
pin "cookie" # @1.0.2
pin "set-cookie-parser" # @2.7.1
