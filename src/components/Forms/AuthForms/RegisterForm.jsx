import { Fragment } from "react"

import TabsDefault from "@/components/UI/Tabs"
import TABS from "@/mocks/tabs"

const RegisterForm = () => {

    return (
        <Fragment>
            <TabsDefault 
                tabs={TABS}
            />
        </Fragment>
    )
}

export default RegisterForm
