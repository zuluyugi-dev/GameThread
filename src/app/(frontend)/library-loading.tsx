import Image from "next/image"
import styles from "./library-loading.module.css"

export function LibraryLoading() {
  return (
    <div className={styles.screen} role="status" aria-label="Loading GameThread">
      <div className={styles.content} aria-hidden="true">
        <div className={styles.windmark}>
          <Image unoptimized className={styles.emblem} src="/gamethread-emblem-bright-red.webp" width={88} height={61} alt="" loading="eager" />
        </div>
        <p className={styles.brand}>Game<span>Thread</span></p>
        <div className={styles.dots}><span /><span /><span /></div>
      </div>
    </div>
  )
}
