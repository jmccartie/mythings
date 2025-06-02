# Pin npm packages by running ./bin/importmap

pin "application"
pin "@hotwired/turbo-rails", to: "turbo.min.js"
pin "@hotwired/stimulus", to: "stimulus.min.js"
pin "@hotwired/stimulus-loading", to: "stimulus-loading.js"
pin_all_from "app/javascript/controllers", under: "controllers"
pin "when_date_picker"
pin "react" # @19.1.0
pin "react-dom" # @19.1.0
pin "react_components"
pin_all_from "app/javascript/components", under: "components"
pin "react-dom/client", to: "react-dom--client.js" # @19.1.0
pin "scheduler" # @0.26.0
