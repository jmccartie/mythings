# Pin npm packages by running ./bin/importmap

pin "application"
pin "spa"
pin "@hotwired/turbo-rails", to: "turbo.min.js"
pin "@hotwired/stimulus", to: "stimulus.min.js"
pin "@hotwired/stimulus-loading", to: "stimulus-loading.js"
pin_all_from "app/javascript/controllers", under: "controllers"
pin_all_from "app/javascript/components", under: "components"
pin_all_from "app/javascript/contexts", under: "contexts"
pin_all_from "app/javascript/services", under: "services"
pin "when_date_picker"
pin "react" # @19.1.0
pin "react-dom" # @19.1.0
pin "react-dom/client", to: "react-dom--client.js" # @19.1.0
pin "scheduler" # @0.26.0
pin "react-router-dom" # @7.6.1
pin "cookie" # @1.0.2
pin "react-router" # @7.6.1
pin "react-router/dom" # @7.6.1
pin "set-cookie-parser" # @2.7.1
