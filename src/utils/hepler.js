import moment from 'moment'

export const dateFormat = date => {
  let result = moment(date).fromNow()
  const now = moment()
  const days = now.diff(date, 'days')
  const weeks = now.diff(date, 'weeks')
  const months = now.diff(date, 'months')
  if (days >= 7) {
    if (days <= 13) {
      result = `a week ago`
    } else if (days > 13 && days <= 25) {
      result = `${weeks} weeks ago`
    } else if (days > 30) {
      result = `${months} months ago`
    }
  } else {
    if (days === 0) {
      result = `today`
    } else {
      result = `${days} days ago`
    }
  }

  return result
}
